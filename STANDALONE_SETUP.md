# Resume Optimizer - Standalone Setup (No Manus Required)

This guide will help you run the Resume Optimizer completely independently without any Manus subscription.

## What's Included

✅ **SQLite Database** - Local database, no external server needed
✅ **Simple Authentication** - Username/password login (no OAuth)
✅ **Free LLM Integration** - Uses HuggingFace API (free tier) or rule-based fallback
✅ **Completely Offline** - Can work without internet after initial setup
✅ **100% Free** - No paid services required

## Prerequisites

- **Node.js** v18+ - [Download](https://nodejs.org/)
- **pnpm** v8+ - Run `npm install -g pnpm`
- **Git** (optional)

## Quick Start (5 minutes)

### 1. Clone or Download the Project

```bash
cd resume_optimizer
```

### 2. Install Dependencies

```bash
pnpm install
```

### 3. Initialize SQLite Database

```bash
# Create and initialize the database
pnpm exec sqlite3 resume_optimizer.db < drizzle/schema.sql
```

Or use the setup script:

```bash
node setup-standalone.js
```

### 4. Create Environment File

Create `.env.local` in the project root:

```bash
# Database (SQLite - local file)
DATABASE_URL=./resume_optimizer.db

# Authentication
JWT_SECRET=your-secret-key-change-this-in-production

# Optional: HuggingFace API for better LLM analysis
# Get free API key from https://huggingface.co/settings/tokens
HUGGINGFACE_API_KEY=hf_your_token_here

# Server
NODE_ENV=development
PORT=3000
```

### 5. Start the Server

```bash
# Start with control script
node server-control.js start

# Or direct command
pnpm run dev
```

### 6. Open in Browser

```
http://localhost:3000
```

## Default Credentials

For testing, you can create an account or use:

- **Username**: demo@example.com
- **Password**: demo123

(You can change this by editing the database directly)

## Features

| Feature | Status | Details |
|---------|--------|---------|
| PDF Upload | ✅ | Upload and parse PDF resumes |
| Job Description Input | ✅ | Paste job descriptions |
| AI Analysis | ✅ | Compare resume vs job description |
| Match Score | ✅ | 0-100% compatibility |
| Keyword Recommendations | ✅ | Missing skills and keywords |
| Rephrasing Suggestions | ✅ | Improve bullet points |
| Analysis History | ✅ | Save past analyses |
| User Accounts | ✅ | Simple login system |
| Responsive Design | ✅ | Works on all devices |

## Architecture

```
Resume Optimizer (Standalone)
├── Frontend (React 19)
│   ├── Home page
│   ├── Upload page
│   ├── Results page
│   └── History page
├── Backend (Express 4)
│   ├── tRPC API
│   ├── PDF parsing
│   ├── LLM analysis
│   └── Authentication
├── Database (SQLite)
│   ├── Users table
│   ├── Resumes table
│   └── Analysis results table
└── LLM Integration
    ├── HuggingFace API (online)
    └── Rule-based fallback (offline)
```

## Configuration Options

### Use HuggingFace API (Better Analysis)

1. Get free API key: https://huggingface.co/settings/tokens
2. Add to `.env.local`:
   ```bash
   HUGGINGFACE_API_KEY=hf_your_token_here
   ```
3. Restart server

### Use Local Ollama (Advanced)

For completely offline AI analysis:

1. Install Ollama: https://ollama.ai
2. Download a model: `ollama pull mistral`
3. Update `server/standalone-llm.ts` to use local endpoint
4. Restart server

### Customize Database Location

```bash
# Use different database file
DATABASE_URL=./my-custom-db.db
```

## Available Commands

| Command | Description |
|---------|-------------|
| `pnpm install` | Install dependencies |
| `pnpm run dev` | Start dev server (hot reload) |
| `pnpm run build` | Build for production |
| `pnpm run start` | Start production server |
| `pnpm test` | Run tests |
| `node server-control.js start` | Start server (background) |
| `node server-control.js stop` | Stop server |
| `node server-control.js status` | Check server status |
| `node setup-standalone.js` | Initialize database |

## Deployment Options

### Option 1: Local Machine (Recommended for Personal Use)

```bash
node server-control.js start
# Access at http://localhost:3000
```

### Option 2: VPS/Cloud Server

1. Upload project to server
2. Install Node.js and pnpm
3. Run setup: `node setup-standalone.js`
4. Start server: `node server-control.js start`
5. Use reverse proxy (nginx) to expose on port 80/443

### Option 3: Docker (Advanced)

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY . .
RUN pnpm install
RUN pnpm run build
EXPOSE 3000
CMD ["pnpm", "run", "start"]
```

Build and run:

```bash
docker build -t resume-optimizer .
docker run -p 3000:3000 resume-optimizer
```

## Troubleshooting

### Port 3000 Already in Use

```bash
# Find process using port 3000
lsof -i :3000

# Kill process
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

### LLM Analysis Not Working

1. Check if HuggingFace API key is set
2. Verify internet connection
3. Check API rate limits (free tier: 30 requests/hour)
4. System will fall back to rule-based analysis

### Can't Connect to Server

```bash
# Check if server is running
node server-control.js status

# View logs
tail -f ~/.resume-optimizer.log

# Restart server
node server-control.js stop
node server-control.js start
```

## Performance Tips

- **First Load**: May take 30 seconds (Vite bundling)
- **PDF Upload**: Large PDFs (>5MB) may take time
- **LLM Analysis**: First request takes ~10 seconds (model loading)
- **Database**: SQLite is fast for single-user, consider PostgreSQL for multiple users

## Security Notes

⚠️ **Important for Production:**

1. Change `JWT_SECRET` in `.env.local`
2. Use HTTPS (nginx reverse proxy with SSL)
3. Add rate limiting
4. Implement password hashing (currently basic)
5. Add CORS restrictions
6. Regular backups of `resume_optimizer.db`

## File Structure

```
resume_optimizer/
├── client/                 # React frontend
├── server/                 # Express backend
│   ├── standalone-auth.ts  # Local authentication
│   ├── standalone-llm.ts   # Free LLM integration
│   └── db.ts               # Database helpers
├── drizzle/                # Database schema
├── resume_optimizer.db     # SQLite database (auto-created)
├── .env.local              # Environment variables
├── server-control.js       # Start/stop script
├── setup-standalone.js     # Database setup
└── LOCAL_SETUP.md          # Local setup guide
```

## Next Steps

1. **Customize Branding** - Edit `client/src/index.css` for colors
2. **Add Features** - Extend with new analysis types
3. **Deploy** - Set up on your own server
4. **Backup** - Regularly backup `resume_optimizer.db`

## Support & Resources

- **Node.js**: https://nodejs.org/docs
- **React**: https://react.dev
- **SQLite**: https://www.sqlite.org/docs.html
- **Drizzle ORM**: https://orm.drizzle.team
- **HuggingFace**: https://huggingface.co/docs

## License

MIT - Free to use and modify

---

**Enjoy your standalone Resume Optimizer! 🚀**

For issues or questions, check the logs:
```bash
tail -f ~/.resume-optimizer.log
```
