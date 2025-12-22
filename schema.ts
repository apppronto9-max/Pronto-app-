import { pgTable, text, serial, integer, boolean, timestamp, real } from "drizzle-orm/pg-core";

// User (client or provider)
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  phone: text("phone"),
  password: text("password").notNull(),
  role: text("role", { enum: ["cliente", "prestador"] }).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Service Categories
export const serviceCategories = pgTable("service_categories", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
});

// Provider Profiles
export const providerProfiles = pgTable("provider_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  category: text("category"),
  bio: text("bio"),
  city: text("city"),
  neighborhood: text("neighborhood"),
  priceRange: text("price_range"),
  available: boolean("available").default(true),
  latitude: real("latitude"),
  longitude: real("longitude"),
});

// Service Requests (Orders)
export const serviceRequests = pgTable("service_requests", {
  id: serial("id").primaryKey(),
  clientId: integer("client_id").notNull().references(() => users.id),
  providerId: integer("provider_id").notNull().references(() => users.id),
  category: text("category").notNull(),
  description: text("description"),
  value: real("value"),
  status: text("status", { 
    enum: ["solicitado", "aceito", "em_andamento", "concluido", "cancelado"] 
  }).default("solicitado"),
  paymentMethod: text("payment_method"),
  paymentStatus: text("payment_status").default("pendente"),
  city: text("city"),
  neighborhood: text("neighborhood"),
  completionCode: text("completion_code"),
  createdAt: timestamp("created_at").defaultNow(),
  finishedAt: timestamp("finished_at"),
});

// Types
export type User = typeof users.$inferSelect;
export type ProviderProfile = typeof providerProfiles.$inferSelect;
export type ServiceRequest = typeof serviceRequests.$inferSelect;
export type ServiceCategory = typeof serviceCategories.$inferSelect;
