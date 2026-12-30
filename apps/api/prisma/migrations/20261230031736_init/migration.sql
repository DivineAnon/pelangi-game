-- CreateEnum
CREATE TYPE "age_group" AS ENUM ('3-4', '4-5', '5-6');

-- CreateEnum
CREATE TYPE "quest_status" AS ENUM ('collecting', 'returning', 'completed');

-- CreateEnum
CREATE TYPE "reward_type" AS ENUM ('sticker', 'animal', 'accessory');

-- CreateTable
CREATE TABLE "parents" (
    "id" UUID NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "password_hash" TEXT NOT NULL,
    "display_name" VARCHAR(100),
    "token_version" INTEGER NOT NULL DEFAULT 0,
    "consent_version" VARCHAR(20) NOT NULL,
    "consent_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "parents_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "children" (
    "id" UUID NOT NULL,
    "parent_id" UUID NOT NULL,
    "nickname" VARCHAR(50),
    "age_group" "age_group" NOT NULL,
    "avatar_id" UUID NOT NULL,
    "stars" INTEGER NOT NULL DEFAULT 0,
    "coins" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "children_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "child_settings" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "lang" VARCHAR(5) NOT NULL DEFAULT 'id',
    "sound" BOOLEAN NOT NULL DEFAULT true,
    "music" BOOLEAN NOT NULL DEFAULT true,
    "wearing" VARCHAR(50),
    "changed_at" JSONB NOT NULL DEFAULT '{}',
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "child_settings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parent_controls" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "daily_minutes" INTEGER,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "parent_controls_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "avatars" (
    "id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" JSONB NOT NULL,
    "look" JSONB NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "avatars_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_worlds" (
    "id" UUID NOT NULL,
    "world_code" VARCHAR(50) NOT NULL,
    "name" JSONB NOT NULL,
    "sort_order" INTEGER NOT NULL DEFAULT 0,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "game_worlds_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "world_levels" (
    "id" UUID NOT NULL,
    "world_id" UUID NOT NULL,
    "level" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "world_levels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "characters" (
    "id" UUID NOT NULL,
    "world_id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" JSONB NOT NULL,
    "look" JSONB NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "characters_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "mini_games" (
    "id" UUID NOT NULL,
    "game_code" VARCHAR(50) NOT NULL,
    "title" JSONB NOT NULL,
    "game_type" VARCHAR(50) NOT NULL,
    "min_age" SMALLINT NOT NULL DEFAULT 3,
    "max_age" SMALLINT NOT NULL DEFAULT 6,
    "configuration" JSONB NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "mini_games_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quests" (
    "id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "world_id" UUID NOT NULL,
    "level_id" UUID NOT NULL,
    "character_id" UUID NOT NULL,
    "mini_game_id" UUID NOT NULL,
    "title" JSONB NOT NULL,
    "content" JSONB NOT NULL,
    "coins" INTEGER NOT NULL,
    "sticker_id" UUID NOT NULL,
    "animal_id" UUID,
    "sort_order" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "quests_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "rewards" (
    "id" UUID NOT NULL,
    "type" "reward_type" NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" JSONB NOT NULL,
    "price" INTEGER,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "rewards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "achievements" (
    "id" UUID NOT NULL,
    "code" VARCHAR(50) NOT NULL,
    "name" JSONB NOT NULL,
    "icon" VARCHAR(50) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "achievements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "content_assets" (
    "id" UUID NOT NULL,
    "key" VARCHAR(100) NOT NULL,
    "kind" VARCHAR(30) NOT NULL,
    "url" TEXT,
    "is_temporary" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "content_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "game_sessions" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "mini_game_id" UUID NOT NULL,
    "quest_id" UUID,
    "score" INTEGER NOT NULL DEFAULT 0,
    "rounds" INTEGER NOT NULL DEFAULT 0,
    "duration_seconds" INTEGER NOT NULL DEFAULT 0,
    "completed" BOOLEAN NOT NULL DEFAULT false,
    "started_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completed_at" TIMESTAMPTZ(3),
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "game_sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "child_progress" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "world_id" UUID NOT NULL,
    "total_stars" INTEGER NOT NULL DEFAULT 0,
    "completed_quests" INTEGER NOT NULL DEFAULT 0,
    "unlocked" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "child_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "quest_progress" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "quest_id" UUID NOT NULL,
    "status" "quest_status" NOT NULL,
    "found" INTEGER[],
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "quest_progress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "child_rewards" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "reward_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "child_rewards_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "child_achievements" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "achievement_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "child_achievements_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "child_game_levels" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "mini_game_id" UUID NOT NULL,
    "level" SMALLINT NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "child_game_levels_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "child_play_days" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "day" DATE NOT NULL,
    "seconds" INTEGER NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "child_play_days_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sync_events" (
    "id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "event_id" UUID NOT NULL,
    "type" VARCHAR(30) NOT NULL,
    "happened_at" TIMESTAMPTZ(3) NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "sync_events_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "parents_email_key" ON "parents"("email");

-- CreateIndex
CREATE INDEX "children_parent_id_idx" ON "children"("parent_id");

-- CreateIndex
CREATE INDEX "children_avatar_id_idx" ON "children"("avatar_id");

-- CreateIndex
CREATE UNIQUE INDEX "child_settings_child_id_key" ON "child_settings"("child_id");

-- CreateIndex
CREATE UNIQUE INDEX "parent_controls_child_id_key" ON "parent_controls"("child_id");

-- CreateIndex
CREATE UNIQUE INDEX "avatars_code_key" ON "avatars"("code");

-- CreateIndex
CREATE UNIQUE INDEX "game_worlds_world_code_key" ON "game_worlds"("world_code");

-- CreateIndex
CREATE UNIQUE INDEX "world_levels_world_id_level_key" ON "world_levels"("world_id", "level");

-- CreateIndex
CREATE UNIQUE INDEX "characters_code_key" ON "characters"("code");

-- CreateIndex
CREATE INDEX "characters_world_id_idx" ON "characters"("world_id");

-- CreateIndex
CREATE UNIQUE INDEX "mini_games_game_code_key" ON "mini_games"("game_code");

-- CreateIndex
CREATE UNIQUE INDEX "quests_code_key" ON "quests"("code");

-- CreateIndex
CREATE INDEX "quests_world_id_idx" ON "quests"("world_id");

-- CreateIndex
CREATE INDEX "quests_level_id_idx" ON "quests"("level_id");

-- CreateIndex
CREATE INDEX "quests_character_id_idx" ON "quests"("character_id");

-- CreateIndex
CREATE INDEX "quests_mini_game_id_idx" ON "quests"("mini_game_id");

-- CreateIndex
CREATE INDEX "quests_sticker_id_idx" ON "quests"("sticker_id");

-- CreateIndex
CREATE INDEX "quests_animal_id_idx" ON "quests"("animal_id");

-- CreateIndex
CREATE UNIQUE INDEX "rewards_type_code_key" ON "rewards"("type", "code");

-- CreateIndex
CREATE UNIQUE INDEX "achievements_code_key" ON "achievements"("code");

-- CreateIndex
CREATE UNIQUE INDEX "content_assets_key_key" ON "content_assets"("key");

-- CreateIndex
CREATE INDEX "game_sessions_child_id_started_at_idx" ON "game_sessions"("child_id", "started_at" DESC);

-- CreateIndex
CREATE INDEX "game_sessions_mini_game_id_idx" ON "game_sessions"("mini_game_id");

-- CreateIndex
CREATE INDEX "game_sessions_quest_id_idx" ON "game_sessions"("quest_id");

-- CreateIndex
CREATE UNIQUE INDEX "game_sessions_child_id_event_id_key" ON "game_sessions"("child_id", "event_id");

-- CreateIndex
CREATE INDEX "child_progress_world_id_idx" ON "child_progress"("world_id");

-- CreateIndex
CREATE UNIQUE INDEX "child_progress_child_id_world_id_key" ON "child_progress"("child_id", "world_id");

-- CreateIndex
CREATE INDEX "quest_progress_quest_id_idx" ON "quest_progress"("quest_id");

-- CreateIndex
CREATE UNIQUE INDEX "quest_progress_child_id_quest_id_key" ON "quest_progress"("child_id", "quest_id");

-- CreateIndex
CREATE INDEX "child_rewards_reward_id_idx" ON "child_rewards"("reward_id");

-- CreateIndex
CREATE UNIQUE INDEX "child_rewards_child_id_reward_id_key" ON "child_rewards"("child_id", "reward_id");

-- CreateIndex
CREATE INDEX "child_achievements_achievement_id_idx" ON "child_achievements"("achievement_id");

-- CreateIndex
CREATE UNIQUE INDEX "child_achievements_child_id_achievement_id_key" ON "child_achievements"("child_id", "achievement_id");

-- CreateIndex
CREATE INDEX "child_game_levels_mini_game_id_idx" ON "child_game_levels"("mini_game_id");

-- CreateIndex
CREATE UNIQUE INDEX "child_game_levels_child_id_mini_game_id_key" ON "child_game_levels"("child_id", "mini_game_id");

-- CreateIndex
CREATE UNIQUE INDEX "child_play_days_child_id_day_key" ON "child_play_days"("child_id", "day");

-- CreateIndex
CREATE UNIQUE INDEX "sync_events_child_id_event_id_key" ON "sync_events"("child_id", "event_id");

-- AddForeignKey
ALTER TABLE "children" ADD CONSTRAINT "children_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "parents"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "children" ADD CONSTRAINT "children_avatar_id_fkey" FOREIGN KEY ("avatar_id") REFERENCES "avatars"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "child_settings" ADD CONSTRAINT "child_settings_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "parent_controls" ADD CONSTRAINT "parent_controls_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "world_levels" ADD CONSTRAINT "world_levels_world_id_fkey" FOREIGN KEY ("world_id") REFERENCES "game_worlds"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "characters" ADD CONSTRAINT "characters_world_id_fkey" FOREIGN KEY ("world_id") REFERENCES "game_worlds"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quests" ADD CONSTRAINT "quests_world_id_fkey" FOREIGN KEY ("world_id") REFERENCES "game_worlds"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quests" ADD CONSTRAINT "quests_level_id_fkey" FOREIGN KEY ("level_id") REFERENCES "world_levels"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quests" ADD CONSTRAINT "quests_character_id_fkey" FOREIGN KEY ("character_id") REFERENCES "characters"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quests" ADD CONSTRAINT "quests_mini_game_id_fkey" FOREIGN KEY ("mini_game_id") REFERENCES "mini_games"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quests" ADD CONSTRAINT "quests_sticker_id_fkey" FOREIGN KEY ("sticker_id") REFERENCES "rewards"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quests" ADD CONSTRAINT "quests_animal_id_fkey" FOREIGN KEY ("animal_id") REFERENCES "rewards"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_sessions" ADD CONSTRAINT "game_sessions_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_sessions" ADD CONSTRAINT "game_sessions_mini_game_id_fkey" FOREIGN KEY ("mini_game_id") REFERENCES "mini_games"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "game_sessions" ADD CONSTRAINT "game_sessions_quest_id_fkey" FOREIGN KEY ("quest_id") REFERENCES "quests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "child_progress" ADD CONSTRAINT "child_progress_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "child_progress" ADD CONSTRAINT "child_progress_world_id_fkey" FOREIGN KEY ("world_id") REFERENCES "game_worlds"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quest_progress" ADD CONSTRAINT "quest_progress_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "quest_progress" ADD CONSTRAINT "quest_progress_quest_id_fkey" FOREIGN KEY ("quest_id") REFERENCES "quests"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "child_rewards" ADD CONSTRAINT "child_rewards_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "child_rewards" ADD CONSTRAINT "child_rewards_reward_id_fkey" FOREIGN KEY ("reward_id") REFERENCES "rewards"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "child_achievements" ADD CONSTRAINT "child_achievements_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "child_achievements" ADD CONSTRAINT "child_achievements_achievement_id_fkey" FOREIGN KEY ("achievement_id") REFERENCES "achievements"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "child_game_levels" ADD CONSTRAINT "child_game_levels_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "child_game_levels" ADD CONSTRAINT "child_game_levels_mini_game_id_fkey" FOREIGN KEY ("mini_game_id") REFERENCES "mini_games"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "child_play_days" ADD CONSTRAINT "child_play_days_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "sync_events" ADD CONSTRAINT "sync_events_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Limits Prisma cannot express.
ALTER TABLE "children" ADD CONSTRAINT "children_totals_check" CHECK ("stars" >= 0 AND "coins" >= 0);
ALTER TABLE "parent_controls" ADD CONSTRAINT "parent_controls_minutes_check" CHECK ("daily_minutes" BETWEEN 5 AND 600);
ALTER TABLE "game_sessions" ADD CONSTRAINT "game_sessions_score_check" CHECK ("score" BETWEEN 0 AND "rounds" AND "duration_seconds" >= 0);
ALTER TABLE "child_play_days" ADD CONSTRAINT "child_play_days_seconds_check" CHECK ("seconds" BETWEEN 0 AND 86400);
