# Resume Optimizer - Local Setup Guide

This guide will help you run the Resume Optimizer on your local machine.

## Prerequisites

Before you start, make sure you have installed:

- **Node.js** (v18 or higher) - [Download](https://nodejs.org/)
- **pnpm** (v8 or higher) - Run `npm install -g pnpm`
- **Git** (optional, for cloning the repository)

## Quick Start

### 1. Clone or Download the Project

```bash
# If you have the project files, navigate to the project directory
cd resume_optimizer
```

### 2. Install Dependencies

```bash
pnpm install
```

This will install all required packages including:
- React 19 (frontend)
- Express 4 (backend)
- tRPC (type-safe API)
- Tailwind CSS 4 (styling)
- Drizzle ORM (database)
- And more...

### 3. Set Up Environment Variables

Create a `.env.local` file in the project root with the following variables:

```bash
# Database Connection (MySQL/TiDB)
DATABASE_URL=mysql://user:password@localhost:3306/resume_optimizer

# OAuth Configuration
VITE_APP_ID=your_manus_app_id
OAUTH_SERVER_URL=https://api.manus.im
VITE_OAUTH_PORTAL_URL=https://login.manus.im

# API Keys
JWT_SECRET=your_jwt_secret_key
BUILT_IN_FORGE_API_KEY=your_api_key
BUILT_IN_FORGE_API_URL=https://api.manus.im/forge

# Frontend Configuration
VITE_FRONTEND_FORGE_API_KEY=your_frontend_api_key
VITE_FRONTEND_FORGE_API_URL=https://api.manus.im/forge
VITE_APP_TITLE=Resume Optimizer
```

**Note:** If you don't have these credentials, you can:
- Use the Manus platform directly (recommended for testing)
- Or set up a local mock OAuth server

### 4. Set Up the Database

```bash
# Run database migrations
pnpm drizzle-kit migrate
```

This will create the necessary tables:
- `users` - Store user accounts
- `resumes` - Store uploaded resumes
- `analysis_results` - Store analysis results

### 5. Start the Server

**Option A: Using the Control Script (Recommended)**

```bash
# Start the server
node server-control.js start

# Check server status
node server-control.js status

# Stop the server
node server-control.js stop
```

**Option B: Direct Command**

```bash
# Development mode with hot reload
pnpm run dev

# Production build and start
pnpm run build
pnpm run start
```

### 6. Access the Application

Once the server is running, open your browser and go to:

```
http://localhost:3000
```

You should see the Resume Optimizer landing page!

## Available Commands

| Command | Description |
|---------|-------------|
| `pnpm install` | Install dependencies |
| `pnpm run dev` | Start development server with hot reload |
| `pnpm run build` | Build for production |
| `pnpm run start` | Start production server |
| `pnpm test` | Run unit tests |
| `pnpm run check` | TypeScript type checking |
| `pnpm run format` | Format code with Prettier |
| `pnpm drizzle-kit generate` | Generate database migrations |
| `pnpm drizzle-kit migrate` | Apply database migrations |
| `node server-control.js start` | Start server with control script |
| `node server-control.js stop` | Stop server with control script |
| `node server-control.js status` | Check server status |

## Project Structure

```
resume_optimizer/
├── client/                 # React frontend
│   ├── src/
│   │   ├── pages/         # Page components
│   │   ├── components/    # Reusable components
│   │   ├── App.tsx        # Main app component
│   │   └── index.css      # Global styles
│   └── index.html         # HTML entry point
├── server/                # Express backend
│   ├── routers.ts         # tRPC procedures
│   ├── db.ts              # Database helpers
│   └── _core/             # Core infrastructure
├── drizzle/               # Database schema & migrations
├── shared/                # Shared types & constants
├── package.json           # Dependencies
└── server-control.js      # Server control script
```

## Features

✅ **PDF Resume Upload** - Upload and parse PDF resumes
✅ **AI Analysis** - Compare resume against job descriptions
✅ **Match Scoring** - Get 0-100% compatibility score
✅ **Keyword Recommendations** - See missing skills and keywords
✅ **Rephrasing Suggestions** - Improve bullet point impact
✅ **Analysis History** - Save and revisit past analyses
✅ **User Authentication** - Secure login with OAuth
✅ **Responsive Design** - Works on desktop, tablet, mobile

## Troubleshooting

### Port 3000 Already in Use

```bash
# Kill the process using port 3000
# On macOS/Linux:
lsof -ti:3000 | xargs kill -9

# On Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

### Database Connection Error

- Verify your `DATABASE_URL` in `.env.local`
- Ensure MySQL/TiDB server is running
- Check database credentials are correct

### Dependencies Not Installing

```bash
# Clear cache and reinstall
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### Hot Reload Not Working

```bash
# Restart the development server
node server-control.js stop
node server-control.js start
```

## Development Tips

1. **Hot Reload** - Changes to frontend code automatically reload in browser
2. **Type Safety** - All backend/frontend communication is type-safe via tRPC
3. **Database** - Use Drizzle ORM for type-safe database queries
4. **Testing** - Run `pnpm test` to execute unit tests
5. **Styling** - Use Tailwind CSS utility classes for styling

## Performance Tips

- Use `pnpm` instead of `npm` for faster installations
- Enable SSD for faster builds
- Use VS Code with Tailwind CSS IntelliSense extension
- Keep browser DevTools closed during development for better performance

## Next Steps

1. **Customize** - Modify colors, fonts, and branding in `client/src/index.css`
2. **Add Features** - Extend functionality by adding new tRPC procedures
3. **Deploy** - Use Manus platform or deploy to your own server
4. **Scale** - Optimize database queries and add caching as needed

## Support & Documentation

- **Manus Docs** - https://docs.manus.im
- **React Docs** - https://react.dev
- **Tailwind CSS** - https://tailwindcss.com
- **tRPC** - https://trpc.io
- **Drizzle ORM** - https://orm.drizzle.team

## License

MIT - Feel free to use this project for personal or commercial purposes.

---

**Happy coding! 🚀**
