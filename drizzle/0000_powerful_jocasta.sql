CREATE TABLE "post_age_limits" (
	"id" text PRIMARY KEY NOT NULL,
	"post_id" text NOT NULL,
	"label" text NOT NULL,
	"value" text NOT NULL,
	"position" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "post_dates" (
	"id" text PRIMARY KEY NOT NULL,
	"post_id" text NOT NULL,
	"label" text NOT NULL,
	"value" text NOT NULL,
	"position" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "post_fees" (
	"id" text PRIMARY KEY NOT NULL,
	"post_id" text NOT NULL,
	"category" text NOT NULL,
	"amount" text NOT NULL,
	"position" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "post_links" (
	"id" text PRIMARY KEY NOT NULL,
	"post_id" text NOT NULL,
	"label" text NOT NULL,
	"url" text NOT NULL,
	"kind" text DEFAULT 'other' NOT NULL,
	"position" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "post_vacancies" (
	"id" text PRIMARY KEY NOT NULL,
	"post_id" text NOT NULL,
	"post_name" text NOT NULL,
	"total" text NOT NULL,
	"qualification" text NOT NULL,
	"position" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "posts" (
	"id" text PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"category" text NOT NULL,
	"organization" text DEFAULT '' NOT NULL,
	"state" text DEFAULT 'All India' NOT NULL,
	"qualifications" text[] DEFAULT '{}' NOT NULL,
	"post_date" timestamp with time zone NOT NULL,
	"last_date" timestamp with time zone,
	"summary" text,
	"age_min" integer,
	"age_max" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "post_age_limits" ADD CONSTRAINT "post_age_limits_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "post_dates" ADD CONSTRAINT "post_dates_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "post_fees" ADD CONSTRAINT "post_fees_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "post_links" ADD CONSTRAINT "post_links_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "post_vacancies" ADD CONSTRAINT "post_vacancies_post_id_posts_id_fk" FOREIGN KEY ("post_id") REFERENCES "public"."posts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "post_age_limits_post_id_idx" ON "post_age_limits" USING btree ("post_id");--> statement-breakpoint
CREATE INDEX "post_dates_post_id_idx" ON "post_dates" USING btree ("post_id");--> statement-breakpoint
CREATE INDEX "post_fees_post_id_idx" ON "post_fees" USING btree ("post_id");--> statement-breakpoint
CREATE INDEX "post_links_post_id_idx" ON "post_links" USING btree ("post_id");--> statement-breakpoint
CREATE INDEX "post_vacancies_post_id_idx" ON "post_vacancies" USING btree ("post_id");--> statement-breakpoint
CREATE UNIQUE INDEX "posts_slug_unique" ON "posts" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "posts_category_idx" ON "posts" USING btree ("category");--> statement-breakpoint
CREATE INDEX "posts_post_date_idx" ON "posts" USING btree ("post_date");