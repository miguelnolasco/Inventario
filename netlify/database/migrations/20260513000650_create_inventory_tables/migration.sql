CREATE TABLE "categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now(),
	"color" text,
	"name" text
);
--> statement-breakpoint
CREATE TABLE "products" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"location" text,
	"updated_at" timestamp with time zone,
	"expiration_date" date,
	"user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now(),
	"barcode" text,
	"name" text,
	"description" text,
	"category" text,
	"unit" text,
	"image_url" text,
	"min_stock" integer,
	"current_stock" integer,
	"purchase_price" numeric,
	"sale_price" numeric
);
--> statement-breakpoint
CREATE TABLE "stock_movements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid,
	"created_at" timestamp with time zone DEFAULT now(),
	"new_stock" integer,
	"previous_stock" integer,
	"movement_type" text,
	"notes" text,
	"product_id" uuid,
	"quantity" integer
);
--> statement-breakpoint
ALTER TABLE "stock_movements" ADD CONSTRAINT "stock_movements_product_id_products_id_fkey" FOREIGN KEY ("product_id") REFERENCES "products"("id");