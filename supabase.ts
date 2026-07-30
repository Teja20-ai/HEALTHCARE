import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Doctor = {
  id: string;
  name: string;
  specialty: string;
  email: string | null;
  phone: string | null;
  bio: string | null;
  image_url: string | null;
  available: boolean;
  created_at: string;
};

export type Patient = {
  id: string;
  user_id: string;
  name: string;
  age: number | null;
  gender: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  notes: string | null;
  created_at: string;
};

export type Appointment = {
  id: string;
  user_id: string;
  patient_id: string;
  doctor_id: string;
  appointment_date: string;
  appointment_time: string;
  reason: string | null;
  status: string;
  notes: string | null;
  created_at: string;
  doctor?: Doctor;
  patient?: Patient;
};

export type Medicine = {
  id: string;
  user_id: string;
  patient_id: string;
  name: string;
  dosage: string | null;
  frequency: string | null;
  start_date: string | null;
  end_date: string | null;
  notes: string | null;
  created_at: string;
  patient?: Patient;
};
