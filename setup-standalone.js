#!/usr/bin/env node

/**
 * Resume Optimizer - Standalone Setup Script
 * 
 * This script initializes the SQLite database for standalone use
 * Run: node setup-standalone.js
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function setupDatabase() {
  const dbPath = path.join(__dirname, 'resume_optimizer.db');

  log('\n🚀 Resume Optimizer - Standalone Setup', 'cyan');
  log('=====================================\n', 'cyan');

  // Check if database already exists
  if (fs.existsSync(dbPath)) {
    log(`✅ Database already exists at: ${dbPath}`, 'green');
    log('Skipping database creation.\n', 'green');
    return;
  }

  try {
    log('📦 Creating SQLite database...', 'blue');
    const db = new Database(dbPath);

    // Enable foreign keys
    db.pragma('foreign_keys = ON');

    // Create users table
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        openId TEXT NOT NULL UNIQUE,
        name TEXT,
        email TEXT UNIQUE,
        loginMethod TEXT,
        role TEXT DEFAULT 'user' CHECK(role IN ('user', 'admin')),
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        lastSignedIn DATETIME DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Create resumes table
    db.exec(`
      CREATE TABLE IF NOT EXISTS resumes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        fileName TEXT NOT NULL,
        fileUrl TEXT NOT NULL,
        extractedText TEXT,
        uploadedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE
      );
    `);

    // Create analysis_results table
    db.exec(`
      CREATE TABLE IF NOT EXISTS analysis_results (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userId INTEGER NOT NULL,
        resumeId INTEGER NOT NULL,
        jobDescription TEXT NOT NULL,
        matchScore INTEGER,
        missingKeywords TEXT,
        technicalSkills TEXT,
        softSkills TEXT,
        suggestions TEXT,
        atsScore INTEGER,
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (userId) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (resumeId) REFERENCES resumes(id) ON DELETE CASCADE
      );
    `);

    // Create indexes for better performance
    db.exec(`
      CREATE INDEX IF NOT EXISTS idx_resumes_userId ON resumes(userId);
      CREATE INDEX IF NOT EXISTS idx_analysis_userId ON analysis_results(userId);
      CREATE INDEX IF NOT EXISTS idx_analysis_resumeId ON analysis_results(resumeId);
      CREATE INDEX IF NOT EXISTS idx_analysis_createdAt ON analysis_results(createdAt);
    `);

    // Create demo user for testing
    const stmt = db.prepare(`
      INSERT INTO users (openId, name, email, loginMethod, role)
      VALUES (?, ?, ?, ?, ?)
    `);

    stmt.run('local-demo-user', 'Demo User', 'demo@example.com', 'local', 'user');

    db.close();

    log('✅ Database created successfully!', 'green');
    log(`📁 Location: ${dbPath}\n`, 'green');

    // Create .env.local if it doesn't exist
    const envPath = path.join(__dirname, '.env.local');
    if (!fs.existsSync(envPath)) {
      log('📝 Creating .env.local file...', 'blue');

      const envContent = `# Resume Optimizer - Standalone Configuration

# Database (SQLite - local file)
DATABASE_URL=./resume_optimizer.db

# Authentication
JWT_SECRET=your-secret-key-change-this-in-production

# Optional: HuggingFace API for better LLM analysis
# Get free API key from https://huggingface.co/settings/tokens
# HUGGINGFACE_API_KEY=hf_your_token_here

# Server
NODE_ENV=development
PORT=3000

# Application
VITE_APP_TITLE=Resume Optimizer
`;

      fs.writeFileSync(envPath, envContent);
      log('✅ .env.local created successfully!', 'green');
      log(`📁 Location: ${envPath}\n`, 'green');
    }

    log('🎉 Setup complete!\n', 'green');
    log('Next steps:', 'yellow');
    log('1. Update .env.local with your settings', 'yellow');
    log('2. Run: pnpm run dev', 'yellow');
    log('3. Open: http://localhost:3000', 'yellow');
    log('4. Login with: demo@example.com / demo123\n', 'yellow');

    log('📚 For more info, see STANDALONE_SETUP.md', 'cyan');
  } catch (error) {
    log(`❌ Setup failed: ${error.message}`, 'red');
    log('Make sure you have better-sqlite3 installed:', 'red');
    log('  pnpm add better-sqlite3 -D\n', 'red');
    process.exit(1);
  }
}

// Run setup
setupDatabase();
