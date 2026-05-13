import { pgTable, uuid, timestamp, text, date, integer, numeric } from "drizzle-orm/pg-core";

export const categories = pgTable("categories", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  color: text("color"),
  name: text("name"),
});

export const products = pgTable("products", {
  id: uuid("id").defaultRandom().primaryKey(),
  location: text("location"),
  updatedAt: timestamp("updated_at", { withTimezone: true }),
  expirationDate: date("expiration_date"),
  userId: uuid("user_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  barcode: text("barcode"),
  name: text("name"),
  description: text("description"),
  category: text("category"),
  unit: text("unit"),
  imageUrl: text("image_url"),
  minStock: integer("min_stock"),
  currentStock: integer("current_stock"),
  purchasePrice: numeric("purchase_price"),
  salePrice: numeric("sale_price"),
});

export const stockMovements = pgTable("stock_movements", {
  id: uuid("id").defaultRandom().primaryKey(),
  userId: uuid("user_id"),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow(),
  newStock: integer("new_stock"),
  previousStock: integer("previous_stock"),
  movementType: text("movement_type"),
  notes: text("notes"),
  productId: uuid("product_id").references(() => products.id),
  quantity: integer("quantity"),
});
