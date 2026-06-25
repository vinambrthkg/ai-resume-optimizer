"""
RESUME OPTIMIZER - SIMPLE BACKEND
==================================
A simple FastAPI server for resume analysis

IMPORTS EXPLANATION:
- fastapi: Framework for building web APIs quickly
- uvicorn: Server to run FastAPI applications
- openai: Library to use OpenAI's GPT-4 AI model
- os: To work with environment variables
- dotenv: To load API keys from .env file
"""

# ==================== IMPORTS ====================

from fastapi import FastAPI, HTTPException  # FastAPI for API, HTTPException for errors
from fastapi.middleware.cors import CORSMiddleware  # Allow requests from frontend
from openai import OpenAI  # OpenAI API client
import os  # To read environment variables
from dotenv import load_dotenv  # To load .env file with API key

# ==================== SETUP ====================

# Load environment variables from .env file
load_dotenv()

# Create FastAPI application
app = FastAPI(title="Resume Optimizer API")

# Allow frontend to communicate with backend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize OpenAI client (uses OPENAI_API_KEY from .env)
client = OpenAI()

# ==================== HELPER FUNCTIONS ====================

def extract_keywords(text: str) -> list:
    """
    Extract important keywords from text
    
    How it works:
    1. Convert text to lowercase
    2. Split into words
    3. Remove common words (the, a, and, etc.)
    4. Return unique keywords
    """
    # Common words to ignore
    stop_words = {
        'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for',
        'of', 'with', 'by', 'from', 'is', 'was', 'are', 'be', 'have', 'has'
    }
    
    # Split text into words and convert to lowercase
    words = text.lower().split()
    
    # Keep only meaningful words
    keywords = []
    for word in words:
        # Remove punctuation and special characters
        clean_word = ''.join(c for c in word if c.isalnum())
        
        # Add if it's meaningful (not in stop_words, not too short)
        if clean_word and len(clean_word) > 2 and clean_word not in stop_words:
            keywords.append(clean_word)
    
    # Return unique keywords
    return list(set(keywords))

def find_missing_keywords(job_keywords: list, resume_keywords: list) -> list:
    """
    Find keywords in job description that are NOT in resume
    
    Example:
    - Job has: ["python", "react", "docker"]
    - Resume has: ["python", "javascript"]
    - Missing: ["react", "docker"]
    """
    resume_keywords_lower = [k.lower() for k in resume_keywords]
    missing = [k for k in job_keywords if k.lower() not in resume_keywords_lower]
    return sorted(list(set(missing)))

def analyze_with_ai(resume_text: str, job_description: str, missing_keywords: list) -> dict:
    """
    Use OpenAI GPT-4 to analyze resume and provide intelligent feedback
    
    What it does:
    1. Sends resume and job description to GPT-4
    2. GPT-4 analyzes and provides:
       - Match score (0-100)
       - Skill gaps
       - Suggestions
    3. Returns structured response
    """
    
    # Create a prompt for GPT-4
    prompt = f"""
    You are a professional resume reviewer. Analyze this resume against the job description.
    
    RESUME:
    {resume_text[:1500]}
    
    JOB DESCRIPTION:
    {job_description[:1500]}
    
    MISSING KEYWORDS: {', '.join(missing_keywords[:10])}
    
    Provide analysis in this exact format:
    MATCH_SCORE: [0-100]
    SKILL_GAPS: [skill1, skill2, skill3]
    SUGGESTIONS: [suggestion1, suggestion2, suggestion3]
    FEEDBACK: [Your overall feedback]
    """
    
    try:
        # Call OpenAI API
        response = client.chat.completions.create(
            model="gpt-4",
            messages=[
                {
                    "role": "system",
                    "content": "You are a professional resume reviewer. Be concise and helpful."
                },
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            temperature=0.5,  # 0.5 = balanced between creative and factual
            max_tokens=500  # Limit response length
        )
        
        # Extract response text
        response_text = response.choices[0].message.content
        
        # Parse the response
        result = {
            "match_score": 75,  # Default
            "skill_gaps": [],
            "suggestions": [],
            "feedback": response_text
        }
        
        # Try to extract match score
        if "MATCH_SCORE:" in response_text:
            try:
                score_text = response_text.split("MATCH_SCORE:")[1].split("\n")[0]
                result["match_score"] = int(''.join(filter(str.isdigit, score_text)))
            except:
                pass
        
        return result
        
    except Exception as e:
        raise Exception(f"AI Analysis failed: {str(e)}")

# ==================== API ENDPOINTS ====================

@app.get("/")
def read_root():
    """
    Health check endpoint
    Returns: Status message
    """
    return {
        "status": "running",
        "message": "Resume Optimizer API is active"
    }

@app.post("/analyze")
def analyze_resume(resume_text: str, job_description: str):
    """
    Main endpoint for resume analysis
    
    Input:
    - resume_text: Resume content (string)
    - job_description: Job description (string)
    
    Output:
    - match_score: How well resume matches job (0-100)
    - missing_keywords: Keywords to add
    - skill_gaps: Skills to develop
    - suggestions: Improvement suggestions
    - feedback: Overall feedback
    """
    
    # Validate inputs
    if not resume_text or len(resume_text.strip()) < 20:
        raise HTTPException(status_code=400, detail="Resume is too short")
    
    if not job_description or len(job_description.strip()) < 20:
        raise HTTPException(status_code=400, detail="Job description is too short")
    
    try:
        # Step 1: Extract keywords from both texts
        job_keywords = extract_keywords(job_description)
        resume_keywords = extract_keywords(resume_text)
        
        # Step 2: Find missing keywords
        missing_keywords = find_missing_keywords(job_keywords, resume_keywords)
        
        # Step 3: Use AI to analyze
        ai_analysis = analyze_with_ai(resume_text, job_description, missing_keywords)
        
        # Step 4: Return results
        return {
            "match_score": ai_analysis["match_score"],
            "missing_keywords": missing_keywords[:15],  # Top 15
            "skill_gaps": ai_analysis["skill_gaps"],
            "suggestions": ai_analysis["suggestions"],
            "overall_feedback": ai_analysis["feedback"],
            "recommendations": [
                "Add missing keywords to your resume",
                "Quantify your achievements with numbers",
                "Use action verbs in bullet points",
                "Tailor resume for each job application",
                "Keep resume to 1-2 pages"
            ]
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error: {str(e)}")

# ==================== RUN SERVER ====================

if __name__ == "__main__":
    import uvicorn
    
    # Start server on localhost:8000
    print("Starting Resume Optimizer Backend...")
    print("Server running on: http://127.0.0.1:8000")
    print("API Documentation: http://127.0.0.1:8000/docs")
    
    uvicorn.run(
        app,
        host="127.0.0.1",
        port=8000,
        reload=True  # Auto-reload when code changes
    )
