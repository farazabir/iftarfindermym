import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Database types
export interface Mosque {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  area: string | null;
  created_at: string;
}

export interface IftarReport {
  id: string;
  mosque_id: string;
  items: string[];
  report_date: string;
  ip_hash: string;
  device_id: string;
  created_at: string;
}

export interface Vote {
  id: string;
  mosque_id: string;
  vote_type: 'confirm' | 'deny';
  ip_hash: string;
  device_id: string;
  vote_date: string;
  created_at: string;
}

export interface MosqueWithStatus extends Mosque {
  confirms: number;
  denies: number;
  items: string[];
  status: 'confirmed' | 'uncertain' | 'denied' | 'no-data';
}
