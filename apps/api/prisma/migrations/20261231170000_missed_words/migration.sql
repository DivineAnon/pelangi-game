-- English words and rules that come back in the next play. Existing sessions get an empty list.
ALTER TABLE "game_sessions" ADD COLUMN "missed" TEXT[] DEFAULT ARRAY[]::TEXT[];
