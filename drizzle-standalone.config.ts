import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  schema: './drizzle/schema.ts',
  out: './drizzle/migrations-sqlite',
  driver: 'better-sqlite',
  dbCredentials: {
    url: './resume_optimizer.db',
  },
});
