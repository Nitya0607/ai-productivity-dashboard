-- ============================================================================
-- Prodify Database Schema Definition
-- Run this script in the Supabase SQL Editor to set up all tables, 
-- functions, triggers, and Row Level Security (RLS) policies.
-- ============================================================================

-- 1. PROFILES TABLE
-- Store display details, daily AI call counters, and timezone configs.
CREATE TABLE public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT,
    avatar_url TEXT,
    timezone TEXT DEFAULT 'UTC' NOT NULL,
    ai_calls_today INTEGER DEFAULT 0 NOT NULL,
    ai_calls_reset_at TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 2. TASKS TABLE
-- Track user tasks, priorities, check statuses, and completion dates.
CREATE TABLE public.tasks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    description TEXT,
    status TEXT DEFAULT 'open' NOT NULL CHECK (status IN ('open', 'completed', 'archived')),
    priority TEXT DEFAULT 'medium' NOT NULL CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
    due_date TEXT, -- Stored as YYYY-MM-DD
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 3. HABITS TABLE
-- Manage recurring daily routines and target day schedules.
CREATE TABLE public.habits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    icon TEXT NOT NULL,
    target_days INTEGER[] NOT NULL, -- Weekdays: 1 = Mon, ..., 7 = Sun
    current_streak INTEGER DEFAULT 0 NOT NULL,
    longest_streak INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- 4. HABIT ENTRIES TABLE
-- Log daily completions of habits. Implements a daily unique limit.
CREATE TABLE public.habit_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    habit_id UUID NOT NULL REFERENCES public.habits(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    entry_date TEXT NOT NULL, -- Stored as YYYY-MM-DD
    completed BOOLEAN DEFAULT TRUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    CONSTRAINT unique_habit_entry_date UNIQUE (habit_id, entry_date)
);

-- 5. JOURNAL ENTRIES TABLE
-- Daily reflections, mood tags, and AI insights.
CREATE TABLE public.journal_entries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    entry_date TEXT NOT NULL, -- Stored as YYYY-MM-DD
    content TEXT NOT NULL,
    mood TEXT CHECK (mood IN ('positive', 'neutral', 'negative')),
    ai_reflection TEXT,
    word_count INTEGER DEFAULT 0 NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    updated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    CONSTRAINT unique_user_journal_date UNIQUE (user_id, entry_date)
);

-- 6. AI BRIEFS TABLE
-- Cache for daily AI-generated briefings.
CREATE TABLE public.ai_briefs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    brief_date TEXT NOT NULL, -- Stored as YYYY-MM-DD
    content TEXT NOT NULL,
    generated_at TIMESTAMPTZ DEFAULT now() NOT NULL,
    CONSTRAINT unique_user_brief_date UNIQUE (user_id, brief_date)
);

-- 7. AUDIT LOG TABLE
-- Record important security, data management, and compliance actions.
CREATE TABLE public.audit_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    resource_type TEXT NOT NULL,
    resource_id UUID,
    created_at TIMESTAMPTZ DEFAULT now() NOT NULL
);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- Enforce absolute data isolation between users.
-- ============================================================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.habit_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_briefs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

-- Profiles Policies
CREATE POLICY select_own_profile ON public.profiles
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY update_own_profile ON public.profiles
    FOR UPDATE USING (auth.uid() = user_id);

-- Tasks Policies
CREATE POLICY select_own_tasks ON public.tasks
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY insert_own_tasks ON public.tasks
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY update_own_tasks ON public.tasks
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY delete_own_tasks ON public.tasks
    FOR DELETE USING (auth.uid() = user_id);

-- Habits Policies
CREATE POLICY select_own_habits ON public.habits
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY insert_own_habits ON public.habits
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY update_own_habits ON public.habits
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY delete_own_habits ON public.habits
    FOR DELETE USING (auth.uid() = user_id);

-- Habit Entries Policies
CREATE POLICY select_own_habit_entries ON public.habit_entries
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY insert_own_habit_entries ON public.habit_entries
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY update_own_habit_entries ON public.habit_entries
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY delete_own_habit_entries ON public.habit_entries
    FOR DELETE USING (auth.uid() = user_id);

-- Journal Entries Policies
CREATE POLICY select_own_journal ON public.journal_entries
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY insert_own_journal ON public.journal_entries
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY update_own_journal ON public.journal_entries
    FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY delete_own_journal ON public.journal_entries
    FOR DELETE USING (auth.uid() = user_id);

-- AI Briefs Policies
CREATE POLICY select_own_briefs ON public.ai_briefs
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY insert_own_briefs ON public.ai_briefs
    FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY update_own_briefs ON public.ai_briefs
    FOR UPDATE USING (auth.uid() = user_id);

-- Audit Log Policies
CREATE POLICY select_own_audits ON public.audit_log
    FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY insert_own_audits ON public.audit_log
    FOR INSERT WITH CHECK (auth.uid() = user_id);

-- ============================================================================
-- SQL AUTOMATION FUNCTIONS & TRIGGERS
-- ============================================================================

-- Function to dynamically refresh updated_at timestamps on record edits
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger AS $$
BEGIN
  new.updated_at = now();
  RETURN new;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE TRIGGER on_profile_updated
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER on_task_updated
  BEFORE UPDATE ON public.tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE TRIGGER on_journal_updated
  BEFORE UPDATE ON public.journal_entries
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- RPC helper allowing server mutations to increment daily AI meters
CREATE OR REPLACE FUNCTION public.increment_ai_calls_today(p_user_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE public.profiles
  SET ai_calls_today = ai_calls_today + 1
  WHERE user_id = p_user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger logic automatically provisioning a profile record when a new user completes signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (user_id, display_name, timezone)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'display_name', new.raw_user_meta_data->>'name', ''),
    'UTC'
  );
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
