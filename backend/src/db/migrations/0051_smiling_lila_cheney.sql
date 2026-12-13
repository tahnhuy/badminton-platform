DROP INDEX "uq_wallet_bank_accounts_user_account";--> statement-breakpoint
ALTER TABLE "wallet_bank_accounts" ADD COLUMN "deleted_at" timestamp;--> statement-breakpoint
CREATE UNIQUE INDEX "uq_wallet_bank_accounts_user_account" ON "wallet_bank_accounts" USING btree ("user_id","bank_code","account_number") WHERE "wallet_bank_accounts"."deleted_at" IS NULL;--> statement-breakpoint
WITH ranked AS (
  SELECT id, row_number() OVER (PARTITION BY user_id ORDER BY is_default DESC, id DESC) AS position
  FROM wallet_bank_accounts WHERE deleted_at IS NULL
)
UPDATE wallet_bank_accounts AS bank SET is_default = (ranked.position = 1)
FROM ranked WHERE ranked.id = bank.id;
