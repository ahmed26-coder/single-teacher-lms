import { pgTable, text, jsonb, uuid, timestamp, customType, index } from 'drizzle-orm/pg-core';
import type { Library, Role } from '@/lib/model';

// One private sandbox per demo, not a marketplace. Its JSON snapshot is locked on writes.
export const spaces = pgTable('lms_spaces', {
  id: uuid('id').defaultRandom().primaryKey(),
  data: jsonb('data').$type<Library>().notNull(),
  created: timestamp('created').defaultNow().notNull(),
});
export const accounts = pgTable('lms_accounts', {
  id: uuid('id').defaultRandom().primaryKey(),
  space: uuid('space')
    .notNull()
    .references(() => spaces.id, { onDelete: 'cascade' }),
  login: text('login').notNull().unique(),
  password: text('password').notNull(),
  reset: text('reset'),
  resetUntil: timestamp('reset_until'),
});
export const sessions = pgTable(
  'lms_sessions',
  {
    digest: text('digest').primaryKey(),
    space: uuid('space')
      .notNull()
      .references(() => spaces.id, { onDelete: 'cascade' }),
    uid: text('uid').notNull(),
    role: text('role').$type<Role>().notNull(),
    expires: timestamp('expires').notNull(),
  },
  (table) => [index('session_by_user').on(table.space, table.uid)],
);
const binary = customType<{ data: Buffer; driverData: Buffer }>({ dataType: () => 'bytea' });
export const files = pgTable('lms_files', {
  id: uuid('id').defaultRandom().primaryKey(),
  space: uuid('space')
    .notNull()
    .references(() => spaces.id, { onDelete: 'cascade' }),
  owner: text('owner').notNull(),
  name: text('name').notNull(),
  mime: text('mime').notNull(),
  kind: text('kind').notNull(),
  payload: binary('payload').notNull(),
});
export const awards = pgTable('lms_awards', {
  id: uuid('id').primaryKey(),
  space: uuid('space')
    .notNull()
    .references(() => spaces.id, { onDelete: 'cascade' }),
});
