# CSV Analyst Agent

An educational project to understand how AI agents work. Upload a CSV, ask questions in natural language, and **watch the agent reason step-by-step**.

## What You'll Learn

This project demonstrates the core **agent loop**:
1. **Observe** - Agent examines the data schema
2. **Think** - Agent reasons about what to do
3. **Act** - Agent calls a tool (describe_data, run_analysis, create_chart, filter_data)
4. **Repeat** - Until the question is answered

## Tech Stack

| Layer     | Tech                          |
|-----------|-------------------------------|
| Frontend  | React + Vite + TailwindCSS + Recharts |
| Backend   | Python + FastAPI              |
| AI        | Groq API (llama-3.3-70b-versatile) - FREE |
| Data      | pandas                        |

## Prerequisites

- **Groq API key** (FREE) - Sign up at [groq.com](https://console.groq.com) and get your free API key
- Node.js 18+
- Python 3.9+

## Quick Start

### 1. Clone and setup

```bash
git clone git@github.com:Arjunmenon0103/csv-analyst-agent.git
cd csv-analyst-agent
```

### 2. Backend setup

```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Create .env file with your Groq API key
echo "GROQ_API_KEY=your_key_here" > .env

# Start the backend
python main.py
```

### 3. Frontend setup (new terminal)

```bash
cd frontend
npm install
npm run dev
```

### 4. Open the app

Go to http://localhost:5173 and:
1. Upload a CSV file (try the sample in `backend/sample_data.csv`)
2. Ask a question like "What columns are in this dataset?"
3. Watch the agent's reasoning chain unfold!

## Sample Questions to Try

- "What columns are in this dataset?"
- "How many rows are there?"
- "What is the average sales amount?"
- "Show me a bar chart of sales by region"
- "Filter rows where quantity > 10"

## Project Structure

```
├── backend/
│   ├── main.py          # FastAPI endpoints
│   ├── agent.py         # The agent loop (the core!)
│   ├── tools.py         # Tool implementations
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   └── components/
│   │       ├── FileUpload.jsx
│   │       ├── ChatInput.jsx
│   │       ├── AgentSteps.jsx    # Shows the reasoning chain
│   │       └── ResultDisplay.jsx
│   └── package.json
└── README.md
```

## How the Agent Works

The agent in `backend/agent.py` follows this pattern:

```python
while not done:
    # 1. Send context + question to LLM
    response = llm.chat(messages, tools=available_tools)
    
    # 2. If LLM wants to use a tool
    if response.tool_calls:
        for tool_call in response.tool_calls:
            result = execute_tool(tool_call)
            messages.append(result)
    
    # 3. If LLM has final answer
    else:
        return response.content
```

This is the fundamental pattern behind ChatGPT plugins, AutoGPT, LangChain agents, and more!

## License

MIT - Built for learning!
