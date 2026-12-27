import {
  boolean,
  int,
  mysqlTable,
  serial,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const circleSignups = mysqlTable("circle_signups", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  circleName: varchar("circle_name", { length: 120 }).notNull(),
  plan: varchar("plan", { length: 32 }).notNull(),
  consent: boolean("consent").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const teamEnquiries = mysqlTable("team_enquiries", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 120 }).notNull(),
  email: varchar("email", { length: 320 }).notNull(),
  company: varchar("company", { length: 160 }).notNull(),
  employeeCount: int("employee_count").notNull(),
  message: text("message"),
  consent: boolean("consent").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export type CircleSignup = typeof circleSignups.$inferSelect;
export type TeamEnquiry = typeof teamEnquiries.$inferSelect;
