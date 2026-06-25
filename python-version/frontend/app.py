"""
RESUME OPTIMIZER - SIMPLE FRONTEND
===================================
A simple Streamlit app for resume analysis UI

IMPORTS EXPLANATION:
- streamlit: Library to create web interfaces without HTML/CSS
- requests: Library to make HTTP requests to backend API
- time: To add delays and timing
"""

# ==================== IMPORTS ====================

import streamlit as st  # For creating web interface
import requests  # For calling backend API
import json  # For handling JSON data

# ==================== PAGE CONFIGURATION ====================

# Configure the page appearance
st.set_page_config(
    page_title="Resume Optimizer",  # Browser tab title
    page_icon="📄",  # Browser tab icon
    layout="wide"  # Use full width
)

# ==================== CONFIGURATION ====================

BACKEND_URL = "http://127.0.0.1:8000"  # Backend server address
TIMEOUT = 30  # Wait max 30 seconds for response

# ==================== HELPER FUNCTIONS ====================

def check_backend():
    """
    Check if backend server is running
    
    Returns: True if running, False if not
    """
    try:
        response = requests.get(f"{BACKEND_URL}/", timeout=5)
        return response.status_code == 200
    except:
        return False

def call_backend_api(resume_text: str, job_description: str) -> dict:
    """
    Call backend API to analyze resume
    
    Input:
    - resume_text: Resume content
    - job_description: Job description
    
    Output:
    - Dictionary with analysis results
    """
    try:
        # Make POST request to backend
        response = requests.post(
            f"{BACKEND_URL}/analyze",
            params={
                "resume_text": resume_text,
                "job_description": job_description
            },
            timeout=TIMEOUT
        )
        
        # Check if request was successful
        if response.status_code == 200:
            return response.json()  # Return results
        else:
            st.error(f"Error: {response.status_code}")
            return None
            
    except requests.exceptions.ConnectionError:
        st.error("❌ Cannot connect to backend. Start it with: python main.py")
        return None
    except requests.exceptions.Timeout:
        st.error("⏱️ Request timed out. Backend is slow.")
        return None
    except Exception as e:
        st.error(f"❌ Error: {str(e)}")
        return None

def display_score(score: int):
    """
    Display match score with color and status
    
    - 80-100: Green (Excellent)
    - 60-79: Yellow (Good)
    - 40-59: Orange (Fair)
    - 0-39: Red (Poor)
    """
    if score >= 80:
        color = "🟢"
        status = "Excellent Match!"
    elif score >= 60:
        color = "🟡"
        status = "Good Match"
    elif score >= 40:
        color = "🟠"
        status = "Fair Match"
    else:
        color = "🔴"
        status = "Poor Match"
    
    # Display score
    st.metric("Match Score", f"{score}%", status)
    
    # Show progress bar
    st.progress(score / 100)

# ==================== MAIN APP ====================

def main():
    """Main application"""
    
    # Header
    st.title("🚀 Resume Optimizer")
    st.write("Analyze your resume against job descriptions with AI")
    
    # Check if backend is running
    if not check_backend():
        st.error("""
        ❌ **Backend is not running!**
        
        Start the backend:
        ```bash
        cd backend
        python main.py
        ```
        """)
        return
    
    st.success("✅ Backend is running")
    
    # ==================== INPUT SECTION ====================
    
    st.header("📝 Enter Your Information")
    
    # Create two columns for inputs
    col1, col2 = st.columns(2)
    
    with col1:
        st.subheader("📄 Your Resume")
        st.info("Paste your resume text here")
        resume_text = st.text_area(
            "Resume",
            placeholder="Paste your resume...",
            height=250,
            label_visibility="collapsed"
        )
    
    with col2:
        st.subheader("💼 Job Description")
        st.info("Paste the job description you want to match")
        job_description = st.text_area(
            "Job Description",
            placeholder="Paste job description...",
            height=250,
            label_visibility="collapsed"
        )
    
    # ==================== ANALYZE BUTTON ====================
    
    st.divider()
    
    col1, col2, col3 = st.columns([1, 1, 1])
    with col2:
        analyze_button = st.button(
            "🔍 Analyze Resume",
            use_container_width=True,
            type="primary"
        )
    
    # ==================== PROCESS ANALYSIS ====================
    
    if analyze_button:
        # Validate inputs
        if not resume_text or len(resume_text.strip()) < 20:
            st.error("❌ Resume is too short")
        elif not job_description or len(job_description.strip()) < 20:
            st.error("❌ Job description is too short")
        else:
            # Show loading spinner
            with st.spinner("🔄 Analyzing..."):
                result = call_backend_api(resume_text, job_description)
            
            # Display results
            if result:
                st.success("✅ Analysis Complete!")
                
                st.divider()
                
                # ==================== RESULTS SECTION ====================
                
                # Match Score
                st.header("📊 Results")
                display_score(result.get("match_score", 0))
                
                st.divider()
                
                # Overall Feedback
                st.subheader("💬 Overall Feedback")
                st.info(result.get("overall_feedback", "No feedback"))
                
                st.divider()
                
                # Missing Keywords
                missing_keywords = result.get("missing_keywords", [])
                if missing_keywords:
                    st.subheader("🔑 Missing Keywords")
                    st.write("Add these keywords to improve match:")
                    
                    # Display in columns
                    cols = st.columns(4)
                    for idx, keyword in enumerate(missing_keywords):
                        with cols[idx % 4]:
                            st.write(f"• {keyword}")
                
                st.divider()
                
                # Skill Gaps
                skill_gaps = result.get("skill_gaps", [])
                if skill_gaps:
                    st.subheader("⚠️ Skill Gaps")
                    st.write("Skills you need to develop:")
                    for skill in skill_gaps:
                        st.write(f"• {skill}")
                
                st.divider()
                
                # Recommendations
                recommendations = result.get("recommendations", [])
                if recommendations:
                    st.subheader("🎯 Recommendations")
                    for idx, rec in enumerate(recommendations, 1):
                        st.write(f"{idx}. {rec}")
                
                st.divider()
                
                # Download Results
                st.subheader("📥 Download Results")
                results_json = json.dumps(result, indent=2)
                st.download_button(
                    label="Download as JSON",
                    data=results_json,
                    file_name="analysis.json",
                    mime="application/json"
                )
    
    # ==================== INFO SECTION ====================
    
    st.divider()
    
    with st.expander("ℹ️ How to Use"):
        st.write("""
        1. **Paste your resume** in the left box
        2. **Paste job description** in the right box
        3. **Click "Analyze Resume"**
        4. **View results** and implement suggestions
        
        ### Tips:
        - Use complete resume text
        - Include full job description
        - Use industry-standard terms
        - Quantify achievements
        """)

# ==================== RUN APP ====================

if __name__ == "__main__":
    main()
