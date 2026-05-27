-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users profile (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  email TEXT,
  full_name TEXT,
  avatar_url TEXT,
  gemini_api_key TEXT,           -- API key user (dienkripsi di application layer atau disimpan lokal)
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Sesi brain dump (setiap kali user klik "Urai")
CREATE TABLE IF NOT EXISTS public.urai_sessions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL DEFAULT 'Fokus Hari Ini',
  brain_dump_text TEXT NOT NULL,
  session_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tasks hasil breakdown AI
CREATE TABLE IF NOT EXISTS public.tasks (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  session_id UUID REFERENCES public.urai_sessions(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 30,
  start_time TIME,
  category TEXT DEFAULT 'lainnya',  -- coding, belajar, istirahat, meeting, lainnya
  is_rest BOOLEAN DEFAULT FALSE,
  order_index INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Progress/completion setiap task
CREATE TABLE IF NOT EXISTS public.task_progress (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  task_id UUID REFERENCES public.tasks(id) ON DELETE CASCADE NOT NULL,
  user_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
  is_completed BOOLEAN DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  UNIQUE(task_id, user_id)
);

-- View untuk daily stats (calculated)
CREATE OR REPLACE VIEW public.daily_stats AS
SELECT 
  tp.user_id,
  t.session_id,
  us.session_date,
  COUNT(t.id) AS total_tasks,
  COUNT(CASE WHEN tp.is_completed THEN 1 END) AS completed_tasks,
  ROUND(
    COUNT(CASE WHEN tp.is_completed THEN 1 END)::NUMERIC / 
    NULLIF(COUNT(t.id), 0) * 100, 1
  ) AS completion_rate
FROM tasks t
LEFT JOIN task_progress tp ON t.id = tp.task_id
LEFT JOIN urai_sessions us ON t.session_id = us.id
GROUP BY tp.user_id, t.session_id, us.session_date;

-- Row Level Security
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.urai_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.task_progress ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can only see own profile" ON public.profiles FOR ALL USING (auth.uid() = id);
CREATE POLICY "Users can only see own sessions" ON public.urai_sessions FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can only see own tasks" ON public.tasks FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "Users can only see own progress" ON public.task_progress FOR ALL USING (auth.uid() = user_id);

-- Trigger untuk auto-create profile saat signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, avatar_url)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
