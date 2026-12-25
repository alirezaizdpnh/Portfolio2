-- Cloudflare D1 (SQLite) Schema for Portfolio CMS
-- Run locally:  npx wrangler d1 execute portfolio-db --local --file=./schema.sql
-- Run remotely: npx wrangler d1 execute portfolio-db --remote --file=./schema.sql

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  cover_image TEXT NOT NULL DEFAULT '',
  tags TEXT NOT NULL DEFAULT '[]',           -- JSON array of strings
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  show_on_homepage INTEGER NOT NULL DEFAULT 0, -- 0 = false, 1 = true
  homepage_order INTEGER NOT NULL DEFAULT 0,
  external_links TEXT NOT NULL DEFAULT '[]', -- JSON array of ExternalLink
  blocks TEXT NOT NULL DEFAULT '[]',         -- JSON array of ContentBlock
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_projects_slug ON projects(slug);
CREATE INDEX IF NOT EXISTS idx_projects_status_homepage ON projects(status, show_on_homepage, homepage_order);
