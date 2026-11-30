import { pgTable, text, integer, boolean, timestamp, serial, varchar } from 'drizzle-orm/pg-core'
import { sql } from 'drizzle-orm'

// 1. Users table (Admins)
export const users = pgTable('users', {
  id: serial('id').primaryKey(),
  username: varchar('username', { length: 100 }).notNull().unique(),
  email: varchar('email', { length: 255 }).notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  role: varchar('role', { length: 50 }).notNull().default('admin'),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
})

// 2. Categories table
export const categories = pgTable('categories', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  brand: varchar('brand', { length: 50 }).notNull().default('dota'), // 'dota' | 'disenarte'
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
})

// 3. Products table
export const products = pgTable('products', {
  id: serial('id').primaryKey(),
  slug: varchar('slug', { length: 255 }).notNull().unique(),
  name: varchar('name', { length: 255 }).notNull(),
  shortDescription: text('short_description'),
  categoryId: integer('category_id').references(() => categories.id, { onDelete: 'set null' }),
  brand: varchar('brand', { length: 50 }).notNull().default('dota'), // 'dota' | 'disenarte'
  isActive: boolean('is_active').notNull().default(true),
  isFeatured: boolean('is_featured').notNull().default(false),
  isOnSale: boolean('is_on_sale').notNull().default(false),
  imageUrl: text('image_url'),
  imageOriginalUrl: text('image_original_url'),
  sortOrder: integer('sort_order').notNull().default(0),
  price: integer('price').notNull().default(0),
  altText: varchar('alt_text', { length: 255 }),
  model3d: varchar('model_3d', { length: 255 }),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
})

// 4. Product Features (bullet points)
export const productFeatures = pgTable('product_features', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  featureText: text('feature_text').notNull(),
  sortOrder: integer('sort_order').notNull().default(0),
})

// 5. Hero / Carousel Slides
export const heroSlides = pgTable('hero_slides', {
  id: serial('id').primaryKey(),
  productId: integer('product_id').notNull().references(() => products.id, { onDelete: 'cascade' }),
  brand: varchar('brand', { length: 50 }).notNull().default('dota'),
  sortOrder: integer('sort_order').notNull().default(0),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
})

// 6. Site Sections Control
export const siteSections = pgTable('site_sections', {
  id: serial('id').primaryKey(),
  sectionKey: varchar('section_key', { length: 100 }).notNull().unique(), // 'inicio' | 'productos' | 'contacto' | 'visitanos'
  sectionName: varchar('section_name', { length: 255 }).notNull(),
  isVisible: boolean('is_visible').notNull().default(true),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
  updatedBy: integer('updated_by').references(() => users.id, { onDelete: 'set null' }),
})

// 7. Attention Lines
export const attentionLines = pgTable('attention_lines', {
  id: serial('id').primaryKey(),
  brand: varchar('brand', { length: 50 }).notNull(), // 'dota' | 'disenarte'
  internalName: varchar('internal_name', { length: 255 }).notNull(),
  whatsappNumber: varchar('whatsapp_number', { length: 50 }),
  mobileNumber: varchar('mobile_number', { length: 50 }),
  formattedNumber: varchar('formatted_number', { length: 50 }),
  isActive: boolean('is_active').notNull().default(true),
  sortOrder: integer('sort_order').notNull().default(0),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
})

// 8. WhatsApp Predefined Messages
export const whatsappMessages = pgTable('whatsapp_messages', {
  id: serial('id').primaryKey(),
  messageText: text('message_text').notNull(),
  brand: varchar('brand', { length: 50 }).notNull().default('dota'),
  isDefault: boolean('is_default').notNull().default(false),
  isActive: boolean('is_active').notNull().default(true),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
})

// 9. Locations / Sedes ("Visítanos")
export const locations = pgTable('locations', {
  id: serial('id').primaryKey(),
  name: varchar('name', { length: 255 }).notNull(),
  address: text('address'),
  city: varchar('city', { length: 100 }),
  department: varchar('department', { length: 100 }),
  latitude: varchar('latitude', { length: 50 }),
  longitude: varchar('longitude', { length: 50 }),
  googleMapsUrl: text('google_maps_url'),
  embedMapUrl: text('embed_map_url'),
  phone: varchar('phone', { length: 50 }),
  scheduleWeekdays: varchar('schedule_weekdays', { length: 255 }),
  scheduleSaturdays: varchar('schedule_saturdays', { length: 255 }),
  scheduleSundays: varchar('schedule_sundays', { length: 255 }),
  isActive: boolean('is_active').notNull().default(true),
  isPrimary: boolean('is_primary').notNull().default(false),
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
  updatedAt: timestamp('updated_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
})

// 10. Audit Logs
export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
  userName: varchar('user_name', { length: 150 }),
  action: varchar('action', { length: 50 }).notNull(), // 'CREATE' | 'UPDATE' | 'DELETE' | 'REORDER' | 'TOGGLE'
  module: varchar('module', { length: 50 }).notNull(), // 'CATEGORIES' | 'PRODUCTS' | 'HERO' | 'SECTIONS' | 'ATTENTION_LINES' | 'WHATSAPP' | 'LOCATIONS' | 'AUTH'
  entityType: varchar('entity_type', { length: 100 }),
  entityId: integer('entity_id'),
  details: text('details'), // JSON string with extra context
  createdAt: timestamp('created_at', { withTimezone: true, mode: 'string' }).default(sql`CURRENT_TIMESTAMP`),
})

// Type helpers
export type User = typeof users.$inferSelect
export type NewUser = typeof users.$inferInsert
export type Category = typeof categories.$inferSelect
export type NewCategory = typeof categories.$inferInsert
export type Product = typeof products.$inferSelect
export type NewProduct = typeof products.$inferInsert
export type ProductFeature = typeof productFeatures.$inferSelect
export type NewProductFeature = typeof productFeatures.$inferInsert
export type HeroSlide = typeof heroSlides.$inferSelect
export type NewHeroSlide = typeof heroSlides.$inferInsert
export type SiteSection = typeof siteSections.$inferSelect
export type AttentionLine = typeof attentionLines.$inferSelect
export type WhatsAppMessage = typeof whatsappMessages.$inferSelect
export type Location = typeof locations.$inferSelect
export type AuditLog = typeof auditLogs.$inferSelect
