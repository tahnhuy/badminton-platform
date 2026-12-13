CREATE INDEX "comment_reactions_user_idx" ON "comment_reactions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "post_comments_reply_to_idx" ON "post_comments" USING btree ("reply_to_id");--> statement-breakpoint
INSERT INTO "system_configs" ("config_key", "config_value", "description")
VALUES
  ('SOCIAL_COMMENT_PREVIEW_LIMIT', '3', 'Maximum root comments shown below a feed post'),
  ('SOCIAL_COMMENT_REPLIES_EXPANDED', 'false', 'Expand comment replies by default in the full comment thread')
ON CONFLICT ("config_key") DO NOTHING;
