import { pool } from '.'

const SQL = `
create table if not exists matches (
  id text primary key, visitor_id text not null, state jsonb not null,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
create table if not exists lines (
  id text primary key, match_id text not null, text text not null, mood text not null, language text not null,
  audio text, request_id text, created_at timestamptz not null default now());
create table if not exists tts_cache (
  cache_key text primary key, audio text not null, request_id text, text text not null,
  created_at timestamptz not null default now());
create table if not exists usage_events (
  id bigserial primary key, visitor_id text not null, kind text not null,
  created_at timestamptz not null default now());
create table if not exists flags (
  id bigserial primary key, line text not null, mood text not null, language text not null,
  transcript text, request_id text, created_at timestamptz not null default now());
`

let ready: Promise<unknown> | null = null

export function ensureSchema() {
  ready ??= pool.query(SQL).catch((err) => {
    ready = null
    throw err
  })
  return ready
}
