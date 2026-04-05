import { createClient } from "@supabase/supabase-js";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("Missing Supabase environment variables. Make sure VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are set.");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Profile = {
  id: string;
  username: string | null;
  avatar_url: string | null;
  created_at: string;
};

export type Progress = {
  id?: string;
  user_id: string;
  mission_id: string;
  task_id: string;
  completed: boolean;
  completed_at: string | null;
};

export type Score = {
  id?: string;
  user_id: string;
  username: string;
  mission_id: string;
  score: number;
  created_at: string;
};

export type ChatHistoryEntry = {
  id?: string;
  user_id: string;
  session_id: string;
  role: "user" | "assistant";
  message: string;
  created_at?: string;
};
