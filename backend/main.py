from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import os
import uuid
import json
from pathlib import Path
from dotenv import load_dotenv
from agent import CSVAnalystAgent

load_dotenv()

app = FastAPI(title="CSV Analyst Agent API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

# Store file info in memory (in production, use a database)
file_storage = {}

class QuestionRequest(BaseModel):
    file_id: str
    question: str

@app.get("/")
def read_root():
    return {"message": "CSV Analyst Agent API", "status": "running"}

@app.post("/upload")
async def upload_csv(file: UploadFile = File(...)):
    """Upload a CSV file and return file info."""
    
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are allowed")
    
    # Generate unique file ID
    file_id = str(uuid.uuid4())
    file_path = UPLOAD_DIR / f"{file_id}.csv"
    
    # Save file
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)
    
    # Store file info
    file_storage[file_id] = {
        "filename": file.filename,
        "path": str(file_path),
        "size": len(content)
    }
    
    return {
        "file_id": file_id,
        "filename": file.filename,
        "size": len(content)
    }

@app.post("/ask")
async def ask_question(request: QuestionRequest):
    """Process a question about the uploaded CSV using the agent."""
    
    # Check if file exists
    if request.file_id not in file_storage:
        raise HTTPException(status_code=404, detail="File not found")
    
    file_info = file_storage[request.file_id]
    csv_path = file_info["path"]
    
    # Get Groq API key
    groq_api_key = os.getenv("GROQ_API_KEY")
    if not groq_api_key:
        raise HTTPException(
            status_code=500, 
            detail="GROQ_API_KEY not set. Please set it in your .env file"
        )
    
    # Create agent and run
    try:
        agent = CSVAnalystAgent(csv_path, groq_api_key)
        
        async def generate_steps():
            """Stream agent steps as Server-Sent Events."""
            result = agent.run(request.question)
            
            # Stream each step
            for step in result["steps"]:
                yield f"data: {json.dumps(step)}\n\n"
            
            # Send completion signal
            yield f"data: {json.dumps({'type': 'complete'})}\n\n"
        
        return StreamingResponse(
            generate_steps(),
            media_type="text/event-stream"
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/files/{file_id}")
def get_file_info(file_id: str):
    """Get information about an uploaded file."""
    if file_id not in file_storage:
        raise HTTPException(status_code=404, detail="File not found")
    return file_storage[file_id]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
