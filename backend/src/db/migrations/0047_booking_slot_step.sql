INSERT INTO "system_configs" ("config_key", "config_value", "description")
VALUES ('BOOKING_SLOT_STEP_MINUTES', '5', 'Minute step used to round up current-day booking start times')
ON CONFLICT ("config_key") DO NOTHING;
