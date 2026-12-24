CREATE TABLE "members" (
	"team_id" uuid NOT NULL,
	"position" smallint NOT NULL,
	"name" text NOT NULL,
	"school" text NOT NULL,
	"grade" text NOT NULL,
	"email" text NOT NULL,
	"phone" text NOT NULL,
	CONSTRAINT "members_position_check" CHECK ("members"."position" between 1 and 3),
	CONSTRAINT "members_grade_check" CHECK ("members"."grade" in ('ม.5', 'ม.6')),
	CONSTRAINT "members_name_check" CHECK (char_length("members"."name") between 1 and 100),
	CONSTRAINT "members_school_check" CHECK (char_length("members"."school") between 1 and 150),
	CONSTRAINT "members_email_check" CHECK (char_length("members"."email") between 1 and 254),
	CONSTRAINT "members_phone_check" CHECK ("members"."phone" ~ '^0[0-9]{8,9}$')
);
--> statement-breakpoint
CREATE TABLE "rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"count" integer NOT NULL,
	"window_start" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "submissions" (
	"team_id" uuid PRIMARY KEY NOT NULL,
	"problem" text NOT NULL,
	"idea" text NOT NULL,
	"impact" text NOT NULL,
	"feasibility" text NOT NULL,
	"scalability" text NOT NULL,
	"slide_url" text NOT NULL,
	"video_url" text NOT NULL,
	CONSTRAINT "submissions_problem_check" CHECK (char_length("submissions"."problem") between 1 and 4000),
	CONSTRAINT "submissions_idea_check" CHECK (char_length("submissions"."idea") between 1 and 6000),
	CONSTRAINT "submissions_impact_check" CHECK (char_length("submissions"."impact") between 1 and 4000),
	CONSTRAINT "submissions_feasibility_check" CHECK (char_length("submissions"."feasibility") between 1 and 4000),
	CONSTRAINT "submissions_scalability_check" CHECK (char_length("submissions"."scalability") between 1 and 4000),
	CONSTRAINT "submissions_slide_check" CHECK ("submissions"."slide_url" like 'https://%' and char_length("submissions"."slide_url") between 1 and 500),
	CONSTRAINT "submissions_video_check" CHECK ("submissions"."video_url" like 'https://%' and char_length("submissions"."video_url") between 1 and 500)
);
--> statement-breakpoint
CREATE TABLE "teams" (
	"id" uuid PRIMARY KEY NOT NULL,
	"reference" text NOT NULL,
	"submission_key" uuid NOT NULL,
	"track" text NOT NULL,
	"name" text NOT NULL,
	"name_key" text NOT NULL,
	"consent_version" text NOT NULL,
	"consented_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "teams_track_check" CHECK ("teams"."track" in ('Red Team', 'Blue Team', 'Purple Team', 'Others')),
	CONSTRAINT "teams_name_check" CHECK (char_length("teams"."name") between 1 and 60)
);
--> statement-breakpoint
ALTER TABLE "members" ADD CONSTRAINT "members_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_team_id_teams_id_fk" FOREIGN KEY ("team_id") REFERENCES "public"."teams"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "members_team_position_unique" ON "members" USING btree ("team_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "members_email_unique" ON "members" USING btree (lower("email"));--> statement-breakpoint
CREATE UNIQUE INDEX "members_phone_unique" ON "members" USING btree ("phone");--> statement-breakpoint
CREATE UNIQUE INDEX "teams_submission_key_unique" ON "teams" USING btree ("submission_key");--> statement-breakpoint
CREATE UNIQUE INDEX "teams_name_key_unique" ON "teams" USING btree ("name_key");--> statement-breakpoint
CREATE UNIQUE INDEX "teams_reference_unique" ON "teams" USING btree ("reference");