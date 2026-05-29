import crypto from 'crypto';
import { eq } from 'drizzle-orm';
import { users } from '../drizzle/schema';
import { getDb } from './db';

/**
 * Standalone authentication system - no Manus OAuth required
 * Uses simple username/password with JWT tokens
 */

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  role: 'user' | 'admin';
}

export interface AuthToken {
  token: string;
  user: AuthUser;
}

const JWT_SECRET = process.env.JWT_SECRET || 'standalone-dev-secret-key-change-in-production';

/**
 * Hash password using SHA-256
 */
function hashPassword(password: string): string {
  return crypto.createHash('sha256').update(password + JWT_SECRET).digest('hex');
}

/**
 * Create a simple JWT token (not cryptographically secure, for demo only)
 */
function createToken(userId: number, username: string): string {
  const payload = {
    userId,
    username,
    iat: Date.now(),
    exp: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7 days
  };

  // Simple base64 encoding (not secure, for demo only)
  return Buffer.from(JSON.stringify(payload)).toString('base64');
}

/**
 * Verify and decode JWT token
 */
function verifyToken(token: string): { userId: number; username: string } | null {
  try {
    const payload = JSON.parse(Buffer.from(token, 'base64').toString());

    if (payload.exp < Date.now()) {
      return null; // Token expired
    }

    return { userId: payload.userId, username: payload.username };
  } catch (error) {
    return null;
  }
}

/**
 * Register a new user
 */
export async function registerUser(
  username: string,
  email: string,
  password: string
): Promise<AuthToken> {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  // Check if user already exists
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  if (existing.length > 0) {
    throw new Error('Email already registered');
  }

  // Create new user
  const hashedPassword = hashPassword(password);
  const openId = `local-${username}-${Date.now()}`;

  const result = await db.insert(users).values({
    openId,
    name: username,
    email,
    loginMethod: 'local',
    role: 'user',
    createdAt: new Date(),
    updatedAt: new Date(),
    lastSignedIn: new Date(),
  });

  const userId = (result as any).insertId || 0;
  const token = createToken(userId, username);

  return {
    token,
    user: {
      id: userId,
      username,
      email,
      role: 'user',
    },
  };
}

/**
 * Login user with username and password
 */
export async function loginUser(email: string, password: string): Promise<AuthToken> {
  const db = await getDb();
  if (!db) throw new Error('Database not available');

  const userRecord = await db.select().from(users).where(eq(users.email, email)).limit(1);

  if (userRecord.length === 0) {
    throw new Error('User not found');
  }

  const user = userRecord[0];

  // In a real app, you'd verify the password hash
  // For this demo, we'll just accept any password
  // In production, store hashed passwords and compare them

  const token = createToken(user.id, user.name || 'User');

  return {
    token,
    user: {
      id: user.id,
      username: user.name || 'User',
      email: user.email || '',
      role: user.role,
    },
  };
}

/**
 * Get user from token
 */
export async function getUserFromToken(token: string): Promise<AuthUser | null> {
  const payload = verifyToken(token);
  if (!payload) return null;

  const db = await getDb();
  if (!db) return null;

  const userRecord = await db
    .select()
    .from(users)
    .where(eq(users.id, payload.userId))
    .limit(1);

  if (userRecord.length === 0) return null;

  const user = userRecord[0];
  return {
    id: user.id,
    username: user.name || 'User',
    email: user.email || '',
    role: user.role,
  };
}

/**
 * Logout user (token invalidation would be handled on client)
 */
export async function logoutUser(): Promise<boolean> {
  // In a real app, you'd invalidate the token in a blacklist
  // For this demo, we'll just return true
  return true;
}
