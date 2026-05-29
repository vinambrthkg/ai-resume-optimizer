#!/usr/bin/env node

/**
 * Resume Optimizer - Local Server Control
 * 
 * Usage:
 *   node server-control.js start    - Start the development server
 *   node server-control.js stop     - Stop the running server
 *   node server-control.js status   - Check server status
 */

const { spawn, exec } = require('child_process');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PID_FILE = path.join(os.homedir(), '.resume-optimizer-pid');
const LOG_FILE = path.join(os.homedir(), '.resume-optimizer.log');

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
};

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

function startServer() {
  // Check if server is already running
  if (fs.existsSync(PID_FILE)) {
    const oldPid = fs.readFileSync(PID_FILE, 'utf8').trim();
    try {
      process.kill(oldPid, 0); // Check if process exists
      log(`⚠️  Server is already running (PID: ${oldPid})`, 'yellow');
      log(`To stop it, run: node server-control.js stop`, 'yellow');
      return;
    } catch (e) {
      // Process doesn't exist, remove stale PID file
      fs.unlinkSync(PID_FILE);
    }
  }

  log('🚀 Starting Resume Optimizer...', 'cyan');

  const logStream = fs.createWriteStream(LOG_FILE, { flags: 'a' });
  logStream.write(`\n\n=== Server started at ${new Date().toISOString()} ===\n`);

  const child = spawn('pnpm', ['run', 'dev'], {
    cwd: __dirname,
    stdio: ['ignore', logStream, logStream],
    detached: true,
  });

  const pid = child.pid;
  fs.writeFileSync(PID_FILE, pid.toString());

  child.unref();

  log(`✅ Server started successfully!`, 'green');
  log(`📊 PID: ${pid}`, 'green');
  log(`🌐 Open your browser: http://localhost:3000`, 'green');
  log(`📝 Logs: ${LOG_FILE}`, 'blue');
  log(`\nTo stop the server, run: node server-control.js stop`, 'yellow');
}

function stopServer() {
  if (!fs.existsSync(PID_FILE)) {
    log('❌ Server is not running', 'red');
    return;
  }

  const pid = fs.readFileSync(PID_FILE, 'utf8').trim();

  try {
    process.kill(pid, 'SIGTERM');
    fs.unlinkSync(PID_FILE);
    log(`✅ Server stopped (PID: ${pid})`, 'green');
  } catch (error) {
    log(`❌ Failed to stop server: ${error.message}`, 'red');
    // Force remove PID file
    if (fs.existsSync(PID_FILE)) {
      fs.unlinkSync(PID_FILE);
    }
  }
}

function checkStatus() {
  if (!fs.existsSync(PID_FILE)) {
    log('❌ Server is not running', 'red');
    return;
  }

  const pid = fs.readFileSync(PID_FILE, 'utf8').trim();

  try {
    process.kill(pid, 0); // Check if process exists
    log(`✅ Server is running (PID: ${pid})`, 'green');
    log(`🌐 Access at: http://localhost:3000`, 'green');
  } catch (e) {
    log(`❌ Server is not running (stale PID file)`, 'red');
    fs.unlinkSync(PID_FILE);
  }
}

function showHelp() {
  log('\n📚 Resume Optimizer - Server Control', 'bright');
  log('=====================================\n', 'bright');
  log('Usage:', 'cyan');
  log('  node server-control.js start    - Start the development server', 'cyan');
  log('  node server-control.js stop     - Stop the running server', 'cyan');
  log('  node server-control.js status   - Check server status', 'cyan');
  log('  node server-control.js help     - Show this help message\n', 'cyan');
  log('Examples:', 'yellow');
  log('  node server-control.js start', 'yellow');
  log('  node server-control.js stop', 'yellow');
  log('  node server-control.js status\n', 'yellow');
}

// Main entry point
const command = process.argv[2]?.toLowerCase() || 'help';

switch (command) {
  case 'start':
    startServer();
    break;
  case 'stop':
    stopServer();
    break;
  case 'status':
    checkStatus();
    break;
  case 'help':
  case '--help':
  case '-h':
    showHelp();
    break;
  default:
    log(`❌ Unknown command: ${command}`, 'red');
    showHelp();
    process.exit(1);
}
