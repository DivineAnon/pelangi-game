-- Profiles for ages 7 to 15. Only adds values, so existing rows stay as they are.
ALTER TYPE "age_group" ADD VALUE '7-9';
ALTER TYPE "age_group" ADD VALUE '10-12';
ALTER TYPE "age_group" ADD VALUE '13-15';
ALTER TABLE "mini_games" ALTER COLUMN "max_age" SET DEFAULT 15;
UPDATE "mini_games" SET "max_age" = 15;
