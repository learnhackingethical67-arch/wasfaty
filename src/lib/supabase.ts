import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type UserRole = 'doctor' | 'pharmacist' | 'patient' | 'admin';
export type PrescriptionStatus = 'new' | 'preparing' | 'dispensed' | 'rejected';
export type Gender = 'male' | 'female';
