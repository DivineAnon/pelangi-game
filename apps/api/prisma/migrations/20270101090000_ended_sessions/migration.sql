-- Devices that signed out. Their tokens are refused although they have not expired yet.
CREATE TABLE "ended_sessions" (
    "id" UUID NOT NULL,
    "parent_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "ended_sessions_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ended_sessions_parent_id_idx" ON "ended_sessions"("parent_id");
ALTER TABLE "ended_sessions" ADD CONSTRAINT "ended_sessions_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "parents"("id") ON DELETE CASCADE ON UPDATE CASCADE;
