CREATE TABLE "members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"team_id" uuid NOT NULL,
	"position" smallint NOT NULL,
	"name" text NOT NULL,
	"school" text NOT NULL,
	"grade" text NOT NULL,
	"email" text,
	"phone" text,
	CONSTRAINT "members_position_check" CHECK ("members"."position" between 1 and 3),
	CONSTRAINT "members_grade_check" CHECK ("members"."grade" in ('ม.5', 'ม.6'))
);
--> statement-breakpoint
CREATE TABLE "rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"count" integer NOT NULL,
	"window_start" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "teams" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"track" text NOT NULL,
	"name" text NOT NULL,
	"name_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "teams_track_check" CHECK ("teams"."track" in ('Red Team', 'Blue Team', 'Purple Team', 'Others'))
);
--> statement-breakpoint
ALTER TABLE "members" ADD CONSTRAINT "members_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "members_team_position_unique" ON "members" USING btree ("team_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "members_leader_email_unique" ON "members" USING btree (lower("email")) WHERE "members"."position" = 1;--> statement-breakpoint
CREATE UNIQUE INDEX "teams_name_key_unique" ON "teams" USING btree ("name_key");--> statement-breakpoint
CREATE INDEX "teams_created_at_index" ON "teams" USING btree ("created_at");