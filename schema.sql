-- Password Manager Database Schema

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  master_hash VARCHAR(255) NOT NULL,
  encrypted_platforms TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Index for faster username lookups
CREATE INDEX IF NOT EXISTS idx_username ON users(username);