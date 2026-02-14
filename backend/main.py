from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
import os
import uuid
import json
from pathlib import Path
from dotenv import load_dotenv
from agent import CSVAnalystAgent, ReviewerAgent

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
        analyst_agent = CSVAnalystAgent(csv_path, groq_api_key)
        reviewer_agent = ReviewerAgent(groq_api_key)
        
        async def generate_steps():
            """Stream agent steps as Server-Sent Events."""
            max_review_loops = 2  # Maximum times to retry after reviewer feedback
            current_answer = None
            
            # Run analyst agent
            result = analyst_agent.run(request.question)
            current_answer = result["answer"]
            
            # Stream each step from analyst
            for step in result["steps"]:
                yield f"data: {json.dumps(step)}\n\n"
            
            # Review loop - reviewer can send back for improvements
            for review_iteration in range(max_review_loops):
                # Run reviewer agent
                yield f"data: {json.dumps({'type': 'reviewer_start', 'content': f'Reviewer Agent is checking the answer (Review #{review_iteration + 1})...'})}\n\n"
                
                review_result = reviewer_agent.review(
                    question=request.question,
                    analyst_answer=current_answer,
                    data_context=result.get("data_context", "")
                )
                
                # Stream the review
                yield f"data: {json.dumps({'type': 'review', 'approved': review_result['approved'], 'confidence': review_result['confidence'], 'content': review_result['feedback'], 'reviewer': review_result['reviewer']})}\n\n"
                
                # If approved or no improvement hint, we're done
                if review_result["approved"] or not review_result.get("improvement_hint"):
                    yield f"data: {json.dumps({'type': 'review_approved', 'content': '✓ Answer approved by Reviewer Agent'})}\n\n"
                    break
                
                # Not approved - send back to analyst for retry
                yield f"data: {json.dumps({'type': 'retry_start', 'content': f'Reviewer rejected. Sending back to Analyst with feedback: {review_result["improvement_hint"]}'})}\n\n"
                
                # Retry with feedback
                retry_result = analyst_agent.retry_with_feedback(
                    original_question=request.question,
                    feedback=review_result["feedback"],
                    improvement_hint=review_result["improvement_hint"]
                )
                
                # Stream retry steps
                for step in retry_result["steps"]:
                    yield f"data: {json.dumps(step)}\n\n"
                
                current_answer = retry_result["answer"]
                result = retry_result  # Update result for next review iteration
            
            # Send completion signal
            yield f"data: {json.dumps({'type': 'complete'})}\n\n"
        
        return StreamingResponse(
            generate_steps(),
            media_type="text/event-stream"
        )
    
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/upload-sample")
async def upload_sample():
    """Load the built-in sample CSV file."""
    sample_path = Path("sample_data.csv")
    if not sample_path.exists():
        raise HTTPException(status_code=404, detail="Sample data not found")
    
    file_id = "sample"
    file_storage[file_id] = {
        "filename": "sample_data.csv",
        "path": str(sample_path),
        "size": sample_path.stat().st_size
    }
    
    return {
        "file_id": file_id,
        "filename": "sample_data.csv",
        "size": sample_path.stat().st_size
    }

@app.get("/files/{file_id}")
def get_file_info(file_id: str):
    """Get information about an uploaded file."""
    if file_id not in file_storage:
        raise HTTPException(status_code=404, detail="File not found")
    return file_storage[file_id]

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
