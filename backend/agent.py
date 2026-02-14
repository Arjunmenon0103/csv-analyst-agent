import json
from typing import List, Dict, Any
from groq import Groq
import os
from tools import DataTools


class ReviewerAgent:
    """A second agent that reviews and critiques the analyst's answer."""
    
    def __init__(self, groq_api_key: str):
        self.client = Groq(api_key=groq_api_key)
    
    def review(self, question: str, analyst_answer: str, data_context: str) -> Dict[str, Any]:
        """Review the analyst's answer and provide feedback."""
        
        system_prompt = """You are a senior data analyst reviewing a junior analyst's work.

IMPORTANT: You must respond in this exact JSON format:
{
  "approved": true or false,
  "confidence": 1-10,
  "feedback": "your feedback here",
  "improvement_hint": "specific suggestion if not approved, or empty string if approved"
}

Rules:
- The DATA CONTEXT below contains aggregated summaries from the actual dataset
- If the analyst's claims match the aggregated data provided, APPROVE the answer
- Set approved=true if the answer is reasonable and consistent with the data context
- Set approved=false ONLY if the answer clearly contradicts the data context
- Don't be overly strict - if the analyst used tools and got results, trust those results
- Give constructive feedback, not harsh criticism"""

        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": f"""
DATA CONTEXT:
{data_context}

ORIGINAL QUESTION:
{question}

ANALYST'S ANSWER:
{analyst_answer}

Review this answer and respond with the JSON format specified.
"""}
        ]
        
        response = self.client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=messages,
            max_tokens=500,
            temperature=0.1
        )
        
        # Parse the response
        content = response.choices[0].message.content
        try:
            # Try to extract JSON from the response
            import re
            json_match = re.search(r'\{.*\}', content, re.DOTALL)
            if json_match:
                review_data = json.loads(json_match.group())
            else:
                review_data = {"approved": True, "confidence": 5, "feedback": content, "improvement_hint": ""}
        except:
            review_data = {"approved": True, "confidence": 5, "feedback": content, "improvement_hint": ""}
        
        return {
            "approved": review_data.get("approved", True),
            "confidence": review_data.get("confidence", 5),
            "feedback": review_data.get("feedback", content),
            "improvement_hint": review_data.get("improvement_hint", ""),
            "reviewer": "Senior Analyst Agent"
        }


class CSVAnalystAgent:
    def __init__(self, csv_path: str, groq_api_key: str):
        self.tools = DataTools(csv_path)
        self.client = Groq(api_key=groq_api_key)
        self.conversation_history = []
        self.steps = []
    
    def retry_with_feedback(self, original_question: str, feedback: str, improvement_hint: str):
        """Retry answering after receiving reviewer feedback."""
        # Add the feedback to conversation history
        retry_prompt = f"""Your previous answer was reviewed and found to be incorrect or incomplete.

REVIEWER FEEDBACK: {feedback}

IMPROVEMENT SUGGESTION: {improvement_hint}

Please try again to answer the original question: "{original_question}"

IMPORTANT: 
- Use the tools to get ACTUAL data before making claims
- Only state facts that are supported by the data you retrieve
- If you're unsure, say so rather than guessing"""
        
        self.conversation_history.append({
            "role": "user", 
            "content": retry_prompt
        })
        
        self.steps.append({
            "type": "retry",
            "content": f"Analyst is retrying based on feedback: {improvement_hint}"
        })
        
        # Run the agent loop again
        return self.run(retry_prompt, is_retry=True)
        
    def _get_tool_definitions(self) -> List[Dict]:
        """Define available tools for the LLM."""
        return [
            {
                "type": "function",
                "function": {
                    "name": "describe_data",
                    "description": "Get schema, shape, sample rows, and null counts of the dataset",
                    "parameters": {
                        "type": "object",
                        "properties": {},
                        "required": []
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "run_analysis",
                    "description": "Execute pandas code on the dataframe. Use 'df' as the dataframe variable.",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "code": {
                                "type": "string",
                                "description": "Pandas code to execute (e.g., 'df.groupby(\"category\")[\"sales\"].sum()')"
                            }
                        },
                        "required": ["code"]
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "create_chart",
                    "description": "Generate chart data for visualization",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "chart_type": {
                                "type": "string",
                                "enum": ["bar", "line", "pie"],
                                "description": "Type of chart to create"
                            },
                            "x_column": {
                                "type": "string",
                                "description": "Column for x-axis or grouping"
                            },
                            "y_column": {
                                "type": "string",
                                "description": "Column for y-axis (optional for pie charts)"
                            },
                            "agg_func": {
                                "type": "string",
                                "enum": ["sum", "mean", "count", "max", "min"],
                                "description": "Aggregation function for bar charts"
                            }
                        },
                        "required": ["chart_type", "x_column"]
                    }
                }
            },
            {
                "type": "function",
                "function": {
                    "name": "filter_data",
                    "description": "Filter the dataframe using a pandas query condition",
                    "parameters": {
                        "type": "object",
                        "properties": {
                            "condition": {
                                "type": "string",
                                "description": "Query condition (e.g., 'age > 30 and city == \"Berlin\"')"
                            }
                        },
                        "required": ["condition"]
                    }
                }
            }
        ]
    
    def _execute_tool(self, tool_name: str, tool_args: Dict[str, Any]) -> Any:
        """Execute a tool and return the result."""
        if tool_name == "describe_data":
            return self.tools.describe_data()
        elif tool_name == "run_analysis":
            return self.tools.run_analysis(tool_args.get("code", ""))
        elif tool_name == "create_chart":
            return self.tools.create_chart(
                tool_args.get("chart_type"),
                tool_args.get("x_column"),
                tool_args.get("y_column"),
                tool_args.get("agg_func")
            )
        elif tool_name == "filter_data":
            return self.tools.filter_data(tool_args.get("condition", ""))
        else:
            return {"error": f"Unknown tool: {tool_name}"}
    
    def run(self, user_question: str, max_iterations: int = 10, is_retry: bool = False):
        """Main agent loop: Observe → Think → Act → Repeat."""
        
        # Only add to history if not a retry (retry already added it)
        if not is_retry:
            self.conversation_history.append({
                "role": "user",
                "content": user_question
            })
            
            self.steps.append({
                "type": "user_question",
                "content": user_question
            })
        
        # System prompt - improved to be more thorough
        system_prompt = """You are a data analyst agent. Your job is to answer questions about CSV data by using the available tools.

IMPORTANT INSTRUCTIONS:
1. ALWAYS start by calling describe_data to understand the dataset structure
2. For questions about "where" or "why" - analyze MULTIPLE dimensions (region, product, time, etc.)
3. Use run_analysis for calculations - write pandas code to aggregate and compare
4. ONLY make claims that are DIRECTLY supported by tool results
5. If the data doesn't support a conclusion, say "Based on the data, I cannot determine..."
6. Use create_chart when the user asks for visualizations
7. Think step-by-step and explain your reasoning
8. If a tool returns an error, try a different approach

CRITICAL: Never guess or make up data. Only state facts from tool results."""

        messages = [{"role": "system", "content": system_prompt}] + self.conversation_history
        
        for iteration in range(max_iterations):
            # Call LLM with error handling
            try:
                response = self.client.chat.completions.create(
                    model="llama-3.3-70b-versatile",
                    messages=messages,
                    tools=self._get_tool_definitions(),
                    tool_choice="auto",
                    max_tokens=2000,
                    temperature=0.1
                )
                message = response.choices[0].message
            except Exception as e:
                error_msg = str(e)
                self.steps.append({
                    "type": "error",
                    "content": f"LLM API error: {error_msg[:200]}"
                })
                # Try without tools as fallback
                try:
                    response = self.client.chat.completions.create(
                        model="llama-3.3-70b-versatile",
                        messages=messages,
                        max_tokens=2000,
                        temperature=0.1
                    )
                    message = response.choices[0].message
                    # Force no tool calls for fallback
                    message.tool_calls = None
                except Exception as e2:
                    return {
                        "answer": f"Sorry, I encountered an error: {str(e2)[:100]}. Please try rephrasing your question.",
                        "steps": self.steps,
                        "data_context": self._get_data_context()
                    }
            
            # If no tool calls, we have the final answer
            if not message.tool_calls:
                final_answer = message.content
                self.steps.append({
                    "type": "final_answer",
                    "content": final_answer
                })
                self.conversation_history.append({
                    "role": "assistant",
                    "content": final_answer
                })
                return {
                    "answer": final_answer,
                    "steps": self.steps,
                    "data_context": self._get_data_context()
                }
            
            # Process tool calls
            self.conversation_history.append({
                "role": "assistant",
                "content": message.content or "",
                "tool_calls": [
                    {
                        "id": tc.id,
                        "type": "function",
                        "function": {
                            "name": tc.function.name,
                            "arguments": tc.function.arguments
                        }
                    } for tc in message.tool_calls
                ]
            })
            
            # Log thinking step
            if message.content:
                self.steps.append({
                    "type": "thinking",
                    "content": message.content
                })
            
            # Execute each tool call
            for tool_call in message.tool_calls:
                tool_name = tool_call.function.name
                tool_args = json.loads(tool_call.function.arguments)
                
                # Log tool call
                self.steps.append({
                    "type": "tool_call",
                    "tool": tool_name,
                    "arguments": tool_args
                })
                
                # Execute tool
                result = self._execute_tool(tool_name, tool_args)
                
                # Log tool result
                self.steps.append({
                    "type": "tool_result",
                    "tool": tool_name,
                    "result": result
                })
                
                # Add tool result to conversation (safely serialize)
                try:
                    result_str = json.dumps(result)
                except (TypeError, ValueError):
                    # Handle non-serializable results (e.g., tuple keys from pandas)
                    result_str = str(result)
                
                self.conversation_history.append({
                    "role": "tool",
                    "tool_call_id": tool_call.id,
                    "name": tool_name,
                    "content": result_str
                })
            
            messages = [{"role": "system", "content": system_prompt}] + self.conversation_history
        
        # Max iterations reached
        return {
            "answer": "I've reached the maximum number of steps. Please try rephrasing your question.",
            "steps": self.steps,
            "data_context": self._get_data_context()
        }
    
    def _get_data_context(self) -> str:
        """Get a comprehensive summary of the data for the reviewer."""
        try:
            info = self.tools.describe_data()
            
            # Get aggregated summaries that the reviewer can use to verify claims
            context_parts = [
                f"Columns: {info['columns']}",
                f"Shape: {info['shape']['rows']} rows x {info['shape']['columns']} columns",
                f"Sample rows: {info['sample_rows'][:3]}"
            ]
            
            # Add key aggregations if possible
            df = self.tools.df
            for col in df.columns:
                if df[col].dtype in ['int64', 'float64']:
                    # Numeric column - show sum by categorical columns
                    for cat_col in df.select_dtypes(include=['object']).columns:
                        try:
                            agg = df.groupby(cat_col)[col].sum().to_dict()
                            context_parts.append(f"{col} by {cat_col}: {agg}")
                        except:
                            pass
                    break  # Just do one numeric column to keep context manageable
            
            return "\n".join(context_parts)
        except Exception as e:
            return f"Data context unavailable: {str(e)}"
