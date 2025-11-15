import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface BirdType {
  id: string;
  name: string;
  description: string;
  color: string;
  speed_multiplier: number;
}

export interface Score {
  id: string;
  player_name: string;
  bird_type_id: string;
  score: number;
  created_at: string;
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  requirement: number;
  icon: string;
}

export interface PlayerAchievement {
  id: string;
  player_name: string;
  achievement_id: string;
  unlocked_at: string;
}
