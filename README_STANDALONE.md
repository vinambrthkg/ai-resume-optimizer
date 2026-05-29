# Resume Optimizer - Standalone Edition

**100% Free • No Manus Required • Works Offline**

A powerful AI-powered resume optimization tool that runs completely on your local machine. Compare your resume against job descriptions, get match scores, and receive actionable recommendations to improve your chances of landing interviews.

## 🚀 Quick Start

```bash
# 1. Install dependencies
pnpm install

# 2. Setup database
node setup-standalone.js

# 3. Start server
node server-control.js start

# 4. Open browser
# http://localhost:3000
```

## ✨ Features

- **📄 PDF Upload** - Upload and parse your resume instantly
- **🎯 Job Matching** - Paste job descriptions and get compatibility analysis
- **📊 Match Score** - See 0-100% compatibility with the job
- **🔑 Keyword Analysis** - Discover missing skills and keywords
- **💡 Smart Suggestions** - Get actionable recommendations to improve your resume
- **📈 ATS Scoring** - Check how well your resume will pass automated screening
- **💾 History** - Save and revisit all your past analyses
- **👤 User Accounts** - Simple login system to keep your data private

## 🛠️ System Requirements

- **Node.js** 18+ ([Download](https://nodejs.org/))
- **pnpm** 8+ (`npm install -g pnpm`)
- **2GB RAM** minimum
- **100MB disk space**

## 📋 Installation

### Step 1: Get the Code

```bash
# Clone or download the project
cd resume_optimizer
```

### Step 2: Install Dependencies

```bash
pnpm install
```

### Step 3: Initialize Database

```bash
node setup-standalone.js
```

This creates:
- SQLite database (`resume_optimizer.db`)
- Environment configuration (`.env.local`)
- Demo user account

### Step 4: Start the Server

```bash
# Option A: Using control script (recommended)
node server-control.js start

# Option B: Direct command
pnpm run dev
```

### Step 5: Access the App

Open your browser and go to:
```
http://localhost:3000
```

**Demo Login:**
- Email: `demo@example.com`
- Password: `demo123`

## 🎮 Usage

### 1. Upload Your Resume

- Click "Get Started Free" on the home page
- Upload your PDF resume (drag & drop supported)
- System extracts text and stores it securely

### 2. Paste Job Description

- Copy the job description from a job posting
- Paste it into the text area
- Click "Analyze"

### 3. Review Results

Get instant insights:
- **Match Score** - How well your resume aligns with the job
- **Missing Keywords** - Skills and keywords to add
- **Technical Skills** - Required technical expertise
- **Soft Skills** - Important interpersonal abilities
- **Suggestions** - Actionable recommendations

### 4. Save & Compare

- All analyses are automatically saved
- Visit "History" to see past analyses
- Compare multiple job opportunities

## 🔧 Commands

| Command | Purpose |
|---------|---------|
| `pnpm install` | Install dependencies |
| `pnpm run dev` | Start dev server (hot reload) |
| `pnpm run build` | Build for production |
| `pnpm run start` | Start production server |
| `pnpm test` | Run unit tests |
| `node server-control.js start` | Start server (background) |
| `node server-control.js stop` | Stop running server |
| `node server-control.js status` | Check server status |
| `node setup-standalone.js` | Initialize database |

## 🌐 Access Methods

### Local Only (Default)
```
http://localhost:3000
```

### From Other Devices on Same Network
```
http://<your-computer-ip>:3000
```

Find your IP:
- **Windows**: `ipconfig` → IPv4 Address
- **Mac/Linux**: `ifconfig` → inet

### Public Internet (Advanced)
Use ngrok or similar tunneling service:
```bash
npm install -g ngrok
ngrok http 3000
```

## 🔐 Security

### Default (Development)
- Simple password authentication
- Local SQLite database
- No external connections required

### Production Recommendations
1. Change `JWT_SECRET` in `.env.local`
2. Use HTTPS (nginx reverse proxy)
3. Add rate limiting
4. Implement password hashing
5. Regular database backups
6. Add CORS restrictions

## 📊 LLM Analysis Options

### Option 1: HuggingFace API (Recommended)
Best analysis quality, free tier available

```bash
# 1. Get free API key
# https://huggingface.co/settings/tokens

# 2. Add to .env.local
HUGGINGFACE_API_KEY=hf_your_token_here

# 3. Restart server
node server-control.js stop
node server-control.js start
```

### Option 2: Rule-Based (Offline)
Works without internet, good for basic analysis

- Automatically used if HuggingFace API unavailable
- Keyword matching and scoring
- No external dependencies

### Option 3: Local Ollama (Advanced)
Completely offline, requires local LLM

```bash
# 1. Install Ollama
# https://ollama.ai

# 2. Download model
ollama pull mistral

# 3. Edit server/standalone-llm.ts to use local endpoint

# 4. Restart server
```

## 📁 Project Structure

```
resume_optimizer/
├── client/                    # React frontend
│   ├── src/
│   │   ├── pages/            # Page components
│   │   ├── components/       # UI components
│   │   ├── App.tsx           # Main app
│   │   └── index.css         # Styles
│   └── index.html            # HTML entry
├── server/                    # Express backend
│   ├── routers.ts            # API endpoints
│   ├── db.ts                 # Database helpers
│   ├── standalone-auth.ts    # Local authentication
│   ├── standalone-llm.ts     # LLM integration
│   └── _core/                # Infrastructure
├── drizzle/                   # Database schema
├── resume_optimizer.db        # SQLite database
├── .env.local                 # Configuration
├── server-control.js          # Start/stop script
├── setup-standalone.js        # Database setup
└── STANDALONE_SETUP.md        # Detailed guide
```

## 🐛 Troubleshooting

### Port 3000 Already in Use

```bash
# Find and kill process
lsof -i :3000
kill -9 <PID>

# Or use different port
PORT=3001 pnpm run dev
```

### Database Errors

```bash
# Reset database
rm resume_optimizer.db
node setup-standalone.js
```

### Can't Access from Other Devices

```bash
# Check firewall settings
# Allow port 3000 through firewall

# Verify server is running
node server-control.js status

# Check your IP address
# Windows: ipconfig
# Mac/Linux: ifconfig
```

### LLM Analysis Slow

- First request takes ~10 seconds (model loading)
- Subsequent requests are faster
- Check internet connection for HuggingFace API
- System falls back to rule-based if API fails

### Out of Memory

```bash
# Increase Node.js memory
NODE_OPTIONS=--max-old-space-size=4096 pnpm run dev
```

## 📚 Documentation

- **[Detailed Setup Guide](./STANDALONE_SETUP.md)** - In-depth configuration
- **[Local Setup Guide](./LOCAL_SETUP.md)** - Alternative setup method
- **[Project TODO](./todo.md)** - Development roadmap

## 🚀 Deployment

### Deploy to VPS

```bash
# 1. SSH into your server
ssh user@your-server.com

# 2. Clone project
git clone <repository-url>
cd resume_optimizer

# 3. Install and setup
pnpm install
node setup-standalone.js

# 4. Start with PM2 (process manager)
npm install -g pm2
pm2 start "pnpm run start" --name "resume-optimizer"

# 5. Setup nginx reverse proxy
# (See STANDALONE_SETUP.md for nginx config)
```

### Deploy with Docker

```bash
# Build image
docker build -t resume-optimizer .

# Run container
docker run -p 3000:3000 -v $(pwd)/data:/app/data resume-optimizer
```

## 💡 Tips & Tricks

1. **Batch Analysis** - Upload multiple resumes and compare against same job
2. **Keyword Database** - Keep a list of industry keywords to add
3. **Template Resumes** - Create templates for different job types
4. **Regular Updates** - Update your resume monthly with new achievements
5. **ATS Optimization** - Use simple formatting for better ATS scores

## 🤝 Contributing

Found a bug? Have a feature request?

1. Check existing issues
2. Create detailed bug report
3. Include steps to reproduce
4. Suggest improvements

## 📄 License

MIT License - Free to use and modify

## 🎓 Learning Resources

- **Node.js**: https://nodejs.org/docs
- **React**: https://react.dev
- **SQLite**: https://www.sqlite.org/docs.html
- **Express**: https://expressjs.com
- **tRPC**: https://trpc.io

## 🆘 Getting Help

### Check Logs

```bash
# View server logs
tail -f ~/.resume-optimizer.log

# View database errors
sqlite3 resume_optimizer.db ".log stdout"
```

### Common Issues

1. **Port already in use** → Change PORT in `.env.local`
2. **Database locked** → Close other database connections
3. **Out of memory** → Increase Node.js heap size
4. **API rate limit** → Wait or get HuggingFace paid plan

## 🌟 Features Roadmap

- [ ] Export analysis as PDF
- [ ] Resume templates
- [ ] Email notifications
- [ ] Batch resume upload
- [ ] Interview prep questions
- [ ] Salary insights
- [ ] Job market analytics
- [ ] Mobile app

## 📞 Support

For issues or questions:

1. Check **STANDALONE_SETUP.md** for detailed guide
2. Review logs: `tail -f ~/.resume-optimizer.log`
3. Restart server: `node server-control.js restart`
4. Reset database: `rm resume_optimizer.db && node setup-standalone.js`

---

**Made with ❤️ for job seekers everywhere**

Start optimizing your resume today! 🚀
