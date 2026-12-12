CREATE TYPE "public"."airing_status" AS ENUM('ongoing', 'ended');--> statement-breakpoint
CREATE TYPE "public"."list_role" AS ENUM('owner', 'editor', 'viewer');--> statement-breakpoint
CREATE TYPE "public"."list_visibility" AS ENUM('private', 'shared');--> statement-breakpoint
CREATE TYPE "public"."media_type" AS ENUM('anime', 'movie', 'series');--> statement-breakpoint
CREATE TYPE "public"."tracking_status" AS ENUM('plan_to_watch', 'watching', 'completed', 'on_hold', 'dropped');--> statement-breakpoint
CREATE TABLE "list_item" (
	"list_id" integer NOT NULL,
	"media_id" integer NOT NULL,
	"added_by_id" integer NOT NULL,
	"position" integer,
	"added_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "list_item_list_id_media_id_pk" PRIMARY KEY("list_id","media_id")
);
--> statement-breakpoint
CREATE TABLE "list_member" (
	"list_id" integer NOT NULL,
	"user_id" integer NOT NULL,
	"role" "list_role" DEFAULT 'viewer' NOT NULL,
	CONSTRAINT "list_member_list_id_user_id_pk" PRIMARY KEY("list_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "list" (
	"id" serial PRIMARY KEY NOT NULL,
	"owner_id" integer NOT NULL,
	"name" text NOT NULL,
	"visibility" "list_visibility" DEFAULT 'private' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media" (
	"id" serial PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"type" "media_type" NOT NULL,
	"image" text,
	"description" text,
	"release_date" date,
	"airing_status" "airing_status",
	"runtime" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "season" (
	"id" serial PRIMARY KEY NOT NULL,
	"media_id" integer NOT NULL,
	"season_number" integer NOT NULL,
	"episode_count" integer NOT NULL,
	CONSTRAINT "season_media_number_unique" UNIQUE("media_id","season_number"),
	CONSTRAINT "season_number_check" CHECK ("season"."season_number" >= 0),
	CONSTRAINT "season_episode_count_check" CHECK ("season"."episode_count" >= 0)
);
--> statement-breakpoint
CREATE TABLE "user_media" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"media_id" integer NOT NULL,
	"status" "tracking_status" DEFAULT 'plan_to_watch' NOT NULL,
	"rating" smallint,
	"started_at" date,
	"finished_at" date,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_media_user_media_unique" UNIQUE("user_id","media_id"),
	CONSTRAINT "user_media_rating_check" CHECK ("user_media"."rating" BETWEEN 0 AND 10)
);
--> statement-breakpoint
CREATE TABLE "user_season" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" integer NOT NULL,
	"season_id" integer NOT NULL,
	"progress" integer DEFAULT 0 NOT NULL,
	"rating" smallint,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "user_season_user_season_unique" UNIQUE("user_id","season_id"),
	CONSTRAINT "user_season_rating_check" CHECK ("user_season"."rating" BETWEEN 0 AND 10),
	CONSTRAINT "user_season_progress_check" CHECK ("user_season"."progress" >= 0)
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" serial PRIMARY KEY NOT NULL,
	"firebase_uid" text NOT NULL,
	"email" text,
	"username" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "users_firebase_uid_unique" UNIQUE("firebase_uid"),
	CONSTRAINT "users_username_unique" UNIQUE("username")
);
--> statement-breakpoint
ALTER TABLE "list_item" ADD CONSTRAINT "list_item_list_id_list_id_fk" FOREIGN KEY ("list_id") REFERENCES "public"."list"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "list_item" ADD CONSTRAINT "list_item_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "list_item" ADD CONSTRAINT "list_item_added_by_id_users_id_fk" FOREIGN KEY ("added_by_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "list_member" ADD CONSTRAINT "list_member_list_id_list_id_fk" FOREIGN KEY ("list_id") REFERENCES "public"."list"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "list_member" ADD CONSTRAINT "list_member_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "list" ADD CONSTRAINT "list_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "season" ADD CONSTRAINT "season_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_media" ADD CONSTRAINT "user_media_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_media" ADD CONSTRAINT "user_media_media_id_media_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_season" ADD CONSTRAINT "user_season_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_season" ADD CONSTRAINT "user_season_season_id_season_id_fk" FOREIGN KEY ("season_id") REFERENCES "public"."season"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "list_item_media_id_idx" ON "list_item" USING btree ("media_id");--> statement-breakpoint
CREATE INDEX "list_item_added_by_id_idx" ON "list_item" USING btree ("added_by_id");--> statement-breakpoint
CREATE INDEX "list_member_user_id_idx" ON "list_member" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "list_owner_id_idx" ON "list" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "user_media_media_id_idx" ON "user_media" USING btree ("media_id");--> statement-breakpoint
CREATE INDEX "user_season_season_id_idx" ON "user_season" USING btree ("season_id");