import json
from typing import List, Dict, Any
from groq import Groq
import os
from tools import DataTools

class CSVAnalystAgent:
    def __init__(self, csv_path: str, groq_api_key: str):
        self.tools = DataTools(csv_path)
        self.client = Groq(api_key=groq_api_key)
        self.conversation_history = []
        self.steps = []
        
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
    
    def run(self, user_question: str, max_iterations: int = 10):
        """Main agent loop: Observe → Think → Act → Repeat."""
        
        # Add user question to history
        self.conversation_history.append({
            "role": "user",
            "content": user_question
        })
        
        self.steps.append({
            "type": "user_question",
            "content": user_question
        })
        
        # System prompt
        system_prompt = """You are a data analyst agent. Your job is to answer questions about CSV data by using the available tools.

IMPORTANT INSTRUCTIONS:
1. Always start by calling describe_data to understand the dataset structure
2. Use run_analysis for calculations and aggregations
3. Use create_chart when the user asks for visualizations
4. Think step-by-step and explain your reasoning
5. If a tool returns an error, try a different approach
6. When you have the final answer, respond directly without calling more tools

Be concise and helpful."""

        messages = [{"role": "system", "content": system_prompt}] + self.conversation_history
        
        for iteration in range(max_iterations):
            # Call LLM
            response = self.client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=messages,
                tools=self._get_tool_definitions(),
                tool_choice="auto",
                max_tokens=2000,
                temperature=0.1
            )
            
            message = response.choices[0].message
            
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
                    "steps": self.steps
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
                
                # Add tool result to conversation
                self.conversation_history.append({
                    "role": "tool",
                    "tool_call_id": tool_call.id,
                    "name": tool_name,
                    "content": json.dumps(result)
                })
            
            messages = [{"role": "system", "content": system_prompt}] + self.conversation_history
        
        # Max iterations reached
        return {
            "answer": "I've reached the maximum number of steps. Please try rephrasing your question.",
            "steps": self.steps
        }
