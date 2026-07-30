/*
# Healthcare App Schema

1. Overview
A patient-facing healthcare management app with Supabase email/password auth.
Each signed-in user manages their own patients (family members), books
appointments with doctors from a shared directory, and tracks medicines
prescribed to their patients.

2. New Tables
- `doctors` — shared directory of doctors (all authenticated users can view/manage).
  - id (uuid pk), name, specialty, email, phone, bio, image_url, available (bool), created_at.
- `patients` — patient profiles owned by the signed-in user.
  - id (uuid pk), user_id (owner, default auth.uid()), name, age, gender, phone, email, address, notes, created_at.
- `appointments` — appointments owned by the signed-in user, linking a patient and a doctor.
  - id (uuid pk), user_id (owner), patient_id (fk patients), doctor_id (fk doctors),
    appointment_date (date), appointment_time (time), reason, status (enum), notes, created_at.
- `medicines` — medicines tracked for a patient, owned by the signed-in user.
  - id (uuid pk), user_id (owner), patient_id (fk patients), name, dosage, frequency,
    start_date, end_date, notes, created_at.

3. Security (RLS)
- `doctors`: shared directory — authenticated users can read/insert/update/delete.
- `patients`, `appointments`, `medicines`: owner-scoped via auth.uid() = user_id.
- Owner columns default to auth.uid() so inserts omitting user_id succeed.
- Child tables (appointments, medicines) reference patients owned by the same user
  via foreign key; RLS on the child table enforces ownership directly through user_id.

4. Important Notes
- All tables have RLS enabled.
- 4 separate policies per table (select/insert/update/delete), no FOR ALL.
- Cascade deletes: deleting a patient removes their appointments and medicines.
*/

-- Doctors: shared directory
CREATE TABLE IF NOT EXISTS doctors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  specialty text NOT NULL,
  email text,
  phone text,
  bio text,
  image_url text,
  available boolean NOT NULL DEFAULT true,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE doctors ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_doctors" ON doctors;
CREATE POLICY "select_doctors" ON doctors FOR SELECT
  TO authenticated USING (true);

DROP POLICY IF EXISTS "insert_doctors" ON doctors;
CREATE POLICY "insert_doctors" ON doctors FOR INSERT
  TO authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "update_doctors" ON doctors;
CREATE POLICY "update_doctors" ON doctors FOR UPDATE
  TO authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "delete_doctors" ON doctors;
CREATE POLICY "delete_doctors" ON doctors FOR DELETE
  TO authenticated USING (true);

-- Patients: owned by user
CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  age integer,
  gender text,
  phone text,
  email text,
  address text,
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_patients" ON patients;
CREATE POLICY "select_own_patients" ON patients FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_patients" ON patients;
CREATE POLICY "insert_own_patients" ON patients FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_patients" ON patients;
CREATE POLICY "update_own_patients" ON patients FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_patients" ON patients;
CREATE POLICY "delete_own_patients" ON patients FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Appointments: owned by user, links patient + doctor
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  doctor_id uuid NOT NULL REFERENCES doctors(id) ON DELETE CASCADE,
  appointment_date date NOT NULL,
  appointment_time time NOT NULL,
  reason text,
  status text NOT NULL DEFAULT 'scheduled',
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_appointments" ON appointments;
CREATE POLICY "select_own_appointments" ON appointments FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_appointments" ON appointments;
CREATE POLICY "insert_own_appointments" ON appointments FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_appointments" ON appointments;
CREATE POLICY "update_own_appointments" ON appointments FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_appointments" ON appointments;
CREATE POLICY "delete_own_appointments" ON appointments FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Medicines: owned by user, links to patient
CREATE TABLE IF NOT EXISTS medicines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  name text NOT NULL,
  dosage text,
  frequency text,
  start_date date,
  end_date date,
  notes text,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE medicines ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_medicines" ON medicines;
CREATE POLICY "select_own_medicines" ON medicines FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_medicines" ON medicines;
CREATE POLICY "insert_own_medicines" ON medicines FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_medicines" ON medicines;
CREATE POLICY "update_own_medicines" ON medicines FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_medicines" ON medicines;
CREATE POLICY "delete_own_medicines" ON medicines FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- Indexes for common queries
CREATE INDEX IF NOT EXISTS idx_patients_user_id ON patients(user_id);
CREATE INDEX IF NOT EXISTS idx_appointments_user_id ON appointments(user_id);
CREATE INDEX IF NOT EXISTS idx_appointments_patient_id ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_doctor_id ON appointments(doctor_id);
CREATE INDEX IF NOT EXISTS idx_medicines_user_id ON medicines(user_id);
CREATE INDEX IF NOT EXISTS idx_medicines_patient_id ON medicines(patient_id);
