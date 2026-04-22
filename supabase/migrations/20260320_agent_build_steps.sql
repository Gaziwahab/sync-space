-- ================================================================
-- Migration: Agent Build Step Tracking + Multiple API Keys
-- ================================================================

-- 1. Add build state columns to projects table
--    build_step: tracks which agent step the pipeline is currently on
--    build_tasks: JSON array of task assignments from the Boss agent
ALTER TABLE public.projects
  ADD COLUMN IF NOT EXISTS build_step TEXT DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS build_tasks TEXT DEFAULT NULL;

-- 2. Allow multiple API keys per provider (e.g. Gemini key + OpenAI key + backup key)
--    Remove the old UNIQUE(user_id, provider) constraint so users can store
--    multiple keys per provider with one marked as active at a time.

-- Drop old unique constraint if it exists
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'user_api_keys_user_id_provider_key' 
    AND conrelid = 'public.user_api_keys'::regclass
  ) THEN
    ALTER TABLE public.user_api_keys DROP CONSTRAINT user_api_keys_user_id_provider_key;
  END IF;
END $$;

-- Add a label column to let users name their keys (e.g. "My Gemini Key", "Work OpenAI")
ALTER TABLE public.user_api_keys
  ADD COLUMN IF NOT EXISTS key_name TEXT DEFAULT NULL;

-- Add unique index: only ONE key can be active per user per provider at a time
CREATE UNIQUE INDEX IF NOT EXISTS user_api_keys_one_active_per_provider
  ON public.user_api_keys (user_id, provider)
  WHERE is_active = true;
