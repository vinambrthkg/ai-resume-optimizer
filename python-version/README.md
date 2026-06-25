# Resume Optimizer - Python Version

A simple, clean AI-powered Resume Optimizer built with Python, FastAPI, and Streamlit.

## 📋 Overview

This is a simplified Python implementation of the Resume Optimizer that analyzes your resume against job descriptions and provides AI-powered recommendations.

### Features

✅ **Resume Analysis** - Compare resume against job descriptions  
✅ **Match Score** - Get a percentage match score (0-100)  
✅ **Missing Keywords** - See what keywords to add  
✅ **Skill Gaps** - Identify missing skills  
✅ **AI Recommendations** - Get personalized suggestions  
✅ **Simple & Clean Code** - Easy to understand and modify  
✅ **Well Documented** - Every line explained  

---

## 🚀 Quick Start

### Prerequisites

- Python 3.8 or higher
- OpenAI API key (get from https://platform.openai.com/api-keys)

### Step 1: Setup Backend

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file and add your API key
echo "OPENAI_API_KEY=sk-your-api-key-here" > .env
```

### Step 2: Setup Frontend

```bash
cd ../frontend

# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (Mac/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### Step 3: Run the Application

**Terminal 1 - Backend:**
```bash
cd backend
source venv/bin/activate  # or venv\Scripts\activate on Windows
python main.py
```

**Terminal 2 - Frontend:**
```bash
cd frontend
source venv/bin/activate  # or venv\Scripts\activate on Windows
streamlit run app.py
```

### Step 4: Open in Browser

- Frontend: http://localhost:8501
- Backend API: http://127.0.0.1:8000
- API Docs: http://127.0.0.1:8000/docs

---

## 📁 Project Structure

```
python-version/
├── backend/
│   ├── main.py              # FastAPI server
│   ├── requirements.txt      # Python dependencies
│   ├── .env.example         # Environment variables template
│   └── venv/                # Virtual environment
│
└── frontend/
    ├── app.py               # Streamlit UI
    ├── requirements.txt      # Python dependencies
    └── venv/                # Virtual environment
```

---

## 🔧 Technology Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| **Backend** | FastAPI | Web API framework |
| **Server** | Uvicorn | ASGI server |
| **Frontend** | Streamlit | Web UI |
| **AI** | OpenAI GPT-4 | Analysis engine |
| **HTTP** | Requests | API calls |

---

## 📚 Code Explanation

### Backend (main.py)

**Main Functions:**

1. **extract_keywords()** - Extracts important keywords from text
2. **find_missing_keywords()** - Finds keywords in job description not in resume
3. **analyze_with_ai()** - Uses GPT-4 to analyze resume

**API Endpoints:**

- `GET /` - Health check
- `POST /analyze` - Analyze resume against job description

### Frontend (app.py)

**Main Components:**

1. **check_backend()** - Verifies backend is running
2. **call_backend_api()** - Calls backend API
3. **display_score()** - Shows match score with colors
4. **main()** - Main UI logic

---

## 🔑 Getting OpenAI API Key

1. Go to https://platform.openai.com/api-keys
2. Sign up or log in
3. Create new API key
4. Copy the key
5. Paste into `.env` file: `OPENAI_API_KEY=sk-xxx...`

---

## 📝 Usage Example

### Sample Resume:
```
JOHN SMITH
Senior Software Engineer
john@email.com

EXPERIENCE
Senior Developer at TechCorp (2020-Present)
- Led team of 5 developers
- Built microservices using Python and FastAPI
- Improved performance by 40%

SKILLS
- Python, JavaScript, React
- FastAPI, Node.js
- PostgreSQL, MongoDB
- Docker, Kubernetes
```

### Sample Job Description:
```
Senior Full Stack Engineer

Requirements:
- 5+ years of experience
- Python and JavaScript skills
- Experience with FastAPI
- Docker and Kubernetes knowledge
- Strong problem-solving skills
```

---

## 🐛 Troubleshooting

### Problem: "Backend not running"
```
Solution: Start backend with: python main.py
```

### Problem: "Module not found"
```
Solution: Make sure virtual environment is activated
```

### Problem: "OpenAI API Error"
```
Solution: Check .env file has correct API key
```

### Problem: "Port already in use"
```
Solution: Another app is using port 8000 or 8501
Kill the process or use different port
```

### Problem: "Cannot connect to backend"
```
Solution:
1. Make sure backend is running
2. Check if port 8000 is available
3. Restart both servers
```

---

## 📖 Imports & Dependencies

### Backend Dependencies

| Package | Purpose |
|---------|---------|
| fastapi | Web framework |
| uvicorn | ASGI server |
| openai | AI analysis |
| python-dotenv | Load environment variables |

### Frontend Dependencies

| Package | Purpose |
|---------|---------|
| streamlit | Web UI |
| requests | HTTP requests |

---

## 🎯 Features Explained

### Match Score
- Compares resume keywords with job description
- Uses AI to analyze overall fit
- Returns score 0-100

### Missing Keywords
- Extracts keywords from job description
- Checks which are missing in resume
- Suggests adding them

### Skill Gaps
- Uses AI to identify required skills
- Finds which skills are missing
- Suggests learning resources

### Recommendations
- Provides actionable advice
- Tailored to your resume
- Easy to implement

---

## 🚀 Deployment

### Local Testing
```bash
# Terminal 1
cd backend && python main.py

# Terminal 2
cd frontend && streamlit run app.py
```

### Cloud Deployment (Optional)

**Backend (Heroku/Railway):**
```bash
# Create Procfile
echo "web: uvicorn main:app --host 0.0.0.0 --port $PORT" > Procfile

# Deploy
git push heroku main
```

**Frontend (Streamlit Cloud):**
1. Push to GitHub
2. Go to https://share.streamlit.io
3. Connect GitHub repo
4. Deploy

---

## 📞 Support

For issues or questions:
1. Check troubleshooting section
2. Review code comments
3. Check API documentation: http://127.0.0.1:8000/docs

---

## 📄 License

This project is open source and available under the MIT License.

---

## 👨‍💻 Author

Created as a 6th semester mini-project for AI-powered resume analysis.

---

## 🔄 Version History

- **v1.0** - Initial release with basic functionality
- Simple, clean code for easy understanding
- Well-documented for presentations
- Perfect for academic projects

---

**Happy analyzing! 🚀**
