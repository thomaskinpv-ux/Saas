-- DispoPilot Schema v1.0
-- Supabase Region: eu-central-1 (Frankfurt) — DSGVO-konform
-- RLS auf allen Tabellen — keine Datenlecks zwischen Betrieben möglich

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE organizations (
  id           UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  name         TEXT NOT NULL,
  plan         TEXT DEFAULT 'starter' CHECK (plan IN ('starter','profi','meister')),
  owner_email  TEXT NOT NULL,
  phone        TEXT,
  address      TEXT,
  deleted_at   TIMESTAMPTZ
);

CREATE TABLE users (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  org_id      UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  full_name   TEXT NOT NULL,
  email       TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'monteur' CHECK (role IN ('chef','disponent','monteur')),
  phone       TEXT,
  color       TEXT DEFAULT '#3B82F6',
  active      BOOLEAN DEFAULT TRUE,
  deleted_at  TIMESTAMPTZ
);

CREATE TABLE customers (
  id          UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  org_id      UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  company     TEXT,
  address     TEXT,
  city        TEXT,
  zip         TEXT,
  phone       TEXT,
  email       TEXT,
  notes       TEXT,
  deleted_at  TIMESTAMPTZ
);

CREATE TABLE jobs (
  id                   UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at           TIMESTAMPTZ DEFAULT NOW(),
  org_id               UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  customer_id          UUID REFERENCES customers(id),
  assigned_user_id     UUID REFERENCES users(id),
  title                TEXT NOT NULL,
  description          TEXT,
  status               TEXT NOT NULL DEFAULT 'offen'
                         CHECK (status IN ('offen','in_bearbeitung','abgeschlossen','storniert')),
  priority             TEXT DEFAULT 'normal'
                         CHECK (priority IN ('normal','hoch','notfall')),
  scheduled_date       DATE,
  scheduled_time_start TIME,
  scheduled_time_end   TIME,
  address              TEXT,
  city                 TEXT,
  zip                  TEXT,
  internal_notes       TEXT,
  completed_at         TIMESTAMPTZ,
  signature_obtained   BOOLEAN DEFAULT FALSE,
  deleted_at           TIMESTAMPTZ
);

CREATE TABLE job_photos (
  id            UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  job_id        UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  org_id        UUID NOT NULL REFERENCES organizations(id),
  storage_path  TEXT NOT NULL,
  caption       TEXT,
  photo_type    TEXT DEFAULT 'allgemein'
                  CHECK (photo_type IN ('vorher','nachher','allgemein','material'))
);

CREATE TABLE job_signatures (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  job_id          UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  org_id          UUID NOT NULL REFERENCES organizations(id),
  customer_name   TEXT NOT NULL,
  signature_data  TEXT NOT NULL,
  signed_at       TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE job_materials (
  id              UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  job_id          UUID NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
  org_id          UUID NOT NULL REFERENCES organizations(id),
  name            TEXT NOT NULL,
  quantity        DECIMAL(10,2) DEFAULT 1,
  unit            TEXT DEFAULT 'Stk',
  unit_price      DECIMAL(10,2),
  article_number  TEXT
);

CREATE TABLE absences (
  id            UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  created_at    TIMESTAMPTZ DEFAULT NOW(),
  org_id        UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
  user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  absence_type  TEXT DEFAULT 'urlaub'
                  CHECK (absence_type IN ('urlaub','krank','notdienst','sonstiges')),
  date_start    DATE NOT NULL,
  date_end      DATE NOT NULL,
  approved      BOOLEAN DEFAULT FALSE,
  notes         TEXT
);

-- Indizes
CREATE INDEX idx_jobs_org_id         ON jobs(org_id);
CREATE INDEX idx_jobs_assigned_user  ON jobs(assigned_user_id);
CREATE INDEX idx_jobs_scheduled_date ON jobs(scheduled_date);
CREATE INDEX idx_jobs_status         ON jobs(status);
CREATE INDEX idx_job_photos_job_id   ON job_photos(job_id);
CREATE INDEX idx_customers_org_id    ON customers(org_id);
CREATE INDEX idx_absences_user_date  ON absences(user_id, date_start);

-- Row Level Security
ALTER TABLE organizations  ENABLE ROW LEVEL SECURITY;
ALTER TABLE users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers      ENABLE ROW LEVEL SECURITY;
ALTER TABLE jobs           ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_photos     ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_signatures ENABLE ROW LEVEL SECURITY;
ALTER TABLE job_materials  ENABLE ROW LEVEL SECURITY;
ALTER TABLE absences       ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION get_user_org_id()
RETURNS UUID AS $$
  SELECT org_id FROM users WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER;

CREATE OR REPLACE FUNCTION get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM users WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER;

CREATE POLICY "org_select"     ON organizations FOR SELECT USING (id = get_user_org_id());
CREATE POLICY "users_select"   ON users FOR SELECT USING (org_id = get_user_org_id());
CREATE POLICY "users_insert"   ON users FOR INSERT WITH CHECK (org_id = get_user_org_id() AND get_user_role() IN ('chef','disponent'));
CREATE POLICY "users_update"   ON users FOR UPDATE USING (org_id = get_user_org_id() AND get_user_role() IN ('chef','disponent'));
CREATE POLICY "customers_all"  ON customers       FOR ALL USING (org_id = get_user_org_id());
CREATE POLICY "jobs_select"    ON jobs            FOR SELECT USING (org_id = get_user_org_id());
CREATE POLICY "jobs_insert"    ON jobs            FOR INSERT WITH CHECK (org_id = get_user_org_id() AND get_user_role() IN ('chef','disponent'));
CREATE POLICY "jobs_update"    ON jobs            FOR UPDATE USING (org_id = get_user_org_id() AND (get_user_role() IN ('chef','disponent') OR assigned_user_id = auth.uid()));
CREATE POLICY "photos_all"     ON job_photos      FOR ALL USING (org_id = get_user_org_id());
CREATE POLICY "sigs_all"       ON job_signatures  FOR ALL USING (org_id = get_user_org_id());
CREATE POLICY "materials_all"  ON job_materials   FOR ALL USING (org_id = get_user_org_id());
CREATE POLICY "absences_all"   ON absences        FOR ALL USING (org_id = get_user_org_id());
