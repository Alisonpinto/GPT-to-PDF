BEGIN;

DO $$
BEGIN
    CREATE TYPE "SupportContributionStatus" AS ENUM ('PENDING', 'VERIFIED', 'REJECTED');
EXCEPTION
    WHEN duplicate_object THEN NULL;
END;
$$;

CREATE TABLE IF NOT EXISTS "SupportContribution" (
    "id" TEXT NOT NULL,
    "attemptId" TEXT NOT NULL,
    "displayName" TEXT,
    "amountPaise" INTEGER NOT NULL CHECK ("amountPaise" > 0),
    "currency" TEXT NOT NULL DEFAULT 'INR' CHECK ("currency" = 'INR'),
    "provider" TEXT NOT NULL DEFAULT 'UPI' CHECK ("provider" = 'UPI'),
    "referenceHash" TEXT NOT NULL CHECK ("referenceHash" ~ '^[a-f0-9]{64}$'),
    "encryptedReference" TEXT NOT NULL,
    "status" "SupportContributionStatus" NOT NULL DEFAULT 'PENDING',
    "isPublic" BOOLEAN NOT NULL DEFAULT FALSE,
    "createdAt" TIMESTAMPTZ(3) NOT NULL DEFAULT NOW(),
    "verifiedAt" TIMESTAMPTZ(3),
    "verifiedBy" TEXT,
    CONSTRAINT "SupportContribution_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "SupportContribution_attemptId_key" UNIQUE ("attemptId"),
    CONSTRAINT "SupportContribution_public_name_check"
        CHECK (NOT "isPublic" OR NULLIF(BTRIM("displayName"), '') IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS "SupportContribution_status_createdAt_idx"
ON "SupportContribution" ("status", "createdAt");

CREATE INDEX IF NOT EXISTS "SupportContribution_referenceHash_status_idx"
ON "SupportContribution" ("referenceHash", "status");

-- Pending claims must not reserve a reference before manual verification.
CREATE UNIQUE INDEX IF NOT EXISTS "SupportContribution_verified_reference_key"
ON "SupportContribution" ("referenceHash")
WHERE "status" = 'VERIFIED';

CREATE OR REPLACE FUNCTION gptpdf_consume_limit(
    p_scope TEXT,
    p_key TEXT,
    p_daily_budget INTEGER
)
RETURNS TABLE (
    success BOOLEAN,
    "limit" INTEGER,
    remaining INTEGER,
    "retryAfterSeconds" INTEGER
)
LANGUAGE plpgsql
AS $$
DECLARE
    v_now BIGINT;
    v_today DATE;
    v_events BIGINT[];
    v_recent BIGINT[];
    v_short_limit INTEGER;
    v_long_limit INTEGER;
    v_short_window BIGINT;
    v_long_window BIGINT;
    v_budget INTEGER;
    v_retry INTEGER;
BEGIN
    IF p_key !~ '^[a-f0-9]{64}$'
       OR p_daily_budget NOT BETWEEN 1 AND 100000
    THEN
        RAISE EXCEPTION 'Invalid rate limit configuration';
    END IF;

    CASE p_scope
        WHEN 'generate' THEN
            v_short_limit := 10;
            v_short_window := 600000;
            v_long_limit := 50;
            v_long_window := 86400000;
        WHEN 'stats' THEN
            v_short_limit := 60;
            v_short_window := 60000;
            v_long_limit := 60;
            v_long_window := 60000;
        WHEN 'telemetry' THEN
            v_short_limit := 10;
            v_short_window := 60000;
            v_long_limit := 10;
            v_long_window := 60000;
        WHEN 'support' THEN
            v_short_limit := 5;
            v_short_window := 60000;
            v_long_limit := 20;
            v_long_window := 86400000;
        ELSE
            RAISE EXCEPTION 'Unsupported rate limit scope';
    END CASE;

    v_today := (clock_timestamp() AT TIME ZONE 'UTC')::date;

    v_retry := GREATEST(
        1,
        CEIL(EXTRACT(EPOCH FROM (
            ((v_today + 1)::timestamp AT TIME ZONE 'UTC')
            - clock_timestamp()
        )))::INTEGER
    );

    IF COALESCE((
        SELECT b."accepted"
        FROM "RateLimitBudget" b
        WHERE b."scope" = p_scope AND b."day" = v_today
    ), 0) >= p_daily_budget THEN
        RETURN QUERY SELECT FALSE, p_daily_budget, 0, v_retry;
        RETURN;
    END IF;

    INSERT INTO "RateLimitState" ("scope", "key", "expiresAt")
    VALUES (p_scope, p_key, NOW() + INTERVAL '1 day')
    ON CONFLICT ("scope", "key") DO NOTHING;

    SELECT r."events"
    INTO v_events
    FROM "RateLimitState" r
    WHERE r."scope" = p_scope AND r."key" = p_key
    FOR UPDATE;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Rate-limit row unavailable';
    END IF;

    v_now := FLOOR(
        EXTRACT(EPOCH FROM clock_timestamp()) * 1000
    )::BIGINT;

    v_events := ARRAY(
        SELECT ts
        FROM unnest(v_events) AS x(ts)
        WHERE ts > v_now - v_long_window
        ORDER BY ts
    );

    v_recent := ARRAY(
        SELECT ts
        FROM unnest(v_events) AS x(ts)
        WHERE ts > v_now - v_short_window
        ORDER BY ts
    );

    IF cardinality(v_recent) >= v_short_limit THEN
        v_retry := GREATEST(1, CEIL(
            (v_recent[1] + v_short_window - v_now) / 1000.0
        )::INTEGER);
        RETURN QUERY SELECT FALSE, v_short_limit, 0, v_retry;
        RETURN;
    END IF;

    IF cardinality(v_events) >= v_long_limit THEN
        v_retry := GREATEST(1, CEIL(
            (v_events[1] + v_long_window - v_now) / 1000.0
        )::INTEGER);
        RETURN QUERY SELECT FALSE, v_long_limit, 0, v_retry;
        RETURN;
    END IF;

    INSERT INTO "RateLimitBudget" ("scope", "day", "accepted")
    VALUES (p_scope, v_today, 1)
    ON CONFLICT ("scope", "day")
    DO UPDATE SET "accepted" = "RateLimitBudget"."accepted" + 1
    WHERE "RateLimitBudget"."accepted" < p_daily_budget
    RETURNING "accepted" INTO v_budget;

    IF NOT FOUND THEN
        RETURN QUERY SELECT FALSE, p_daily_budget, 0, v_retry;
        RETURN;
    END IF;

    UPDATE "RateLimitState" r
    SET
        "events" = array_append(v_events, v_now),
        "expiresAt" = to_timestamp(
            (v_now + v_long_window) / 1000.0
        )
    WHERE r."scope" = p_scope AND r."key" = p_key;

    RETURN QUERY SELECT
        TRUE,
        v_short_limit,
        LEAST(
            v_short_limit - cardinality(v_recent) - 1,
            v_long_limit - cardinality(v_events) - 1,
            p_daily_budget - v_budget
        ),
        0;
END;
$$;

COMMIT;
