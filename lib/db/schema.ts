import { bigserial, jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core'
import type { MatchState } from '@/lib/game/types'

export const matches = pgTable('matches', {
  id: text('id').primaryKey(),
  visitorId: text('visitor_id').notNull(),
  state: jsonb('state').$type<MatchState>().notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})

export const lines = pgTable('lines', {
  id: text('id').primaryKey(),
  matchId: text('match_id').notNull(),
  text: text('text').notNull(),
  mood: text('mood').notNull(),
  language: text('language').notNull(),
  audio: text('audio'),
  requestId: text('request_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const ttsCache = pgTable('tts_cache', {
  cacheKey: text('cache_key').primaryKey(),
  audio: text('audio').notNull(),
  requestId: text('request_id'),
  text: text('text').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const usageEvents = pgTable('usage_events', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  visitorId: text('visitor_id').notNull(),
  kind: text('kind').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const flags = pgTable('flags', {
  id: bigserial('id', { mode: 'number' }).primaryKey(),
  line: text('line').notNull(),
  mood: text('mood').notNull(),
  language: text('language').notNull(),
  transcript: text('transcript'),
  requestId: text('request_id'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})
