-- ShiftSync Enterprise — Complete Database Schema
-- PostgreSQL 16 | Version 1.0.0

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── ORGANIZATIONS ──────────────────────────────────────────────────
CREATE TABLE organizations (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name            VARCHAR(200) NOT NULL,
    logo_url        VARCHAR(500),
    timezone        VARCHAR(100) NOT NULL DEFAULT 'Asia/Kolkata',
    country         VARCHAR(100) NOT NULL DEFAULT 'India',
    currency        VARCHAR(10)  NOT NULL DEFAULT 'INR',
    working_days    VARCHAR(100) NOT NULL DEFAULT 'MON,TUE,WED,THU,FRI',
    weekend_policy  VARCHAR(50)  NOT NULL DEFAULT 'FIXED',
    setup_complete  BOOLEAN      NOT NULL DEFAULT FALSE,
    is_active       BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- ── DEPARTMENTS ────────────────────────────────────────────────────
CREATE TABLE departments (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name            VARCHAR(200) NOT NULL,
    code            VARCHAR(50),
    description     TEXT,
    is_archived     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_dept_org ON departments(org_id);

-- ── TEAMS ──────────────────────────────────────────────────────────
CREATE TABLE teams (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    dept_id         UUID NOT NULL REFERENCES departments(id) ON DELETE CASCADE,
    name            VARCHAR(200) NOT NULL,
    description     TEXT,
    is_archived     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_team_dept ON teams(dept_id);

-- ── ROLES ──────────────────────────────────────────────────────────
CREATE TABLE roles (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    system_role     VARCHAR(50) NOT NULL DEFAULT 'EMPLOYEE',
    permissions     JSONB NOT NULL DEFAULT '[]',
    is_custom       BOOLEAN NOT NULL DEFAULT FALSE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_role_org ON roles(org_id);

-- ── USERS ──────────────────────────────────────────────────────────
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    dept_id         UUID REFERENCES departments(id),
    team_id         UUID REFERENCES teams(id),
    role_id         UUID REFERENCES roles(id),
    manager_id      UUID REFERENCES users(id),
    employee_code   VARCHAR(50),
    first_name      VARCHAR(100) NOT NULL,
    last_name       VARCHAR(100) NOT NULL,
    email           VARCHAR(255) NOT NULL UNIQUE,
    password_hash   VARCHAR(500),
    phone           VARCHAR(30),
    photo_url       VARCHAR(500),
    level           VARCHAR(50) DEFAULT 'L1',
    default_shift   VARCHAR(20),
    wfh_eligible    BOOLEAN NOT NULL DEFAULT TRUE,
    join_date       DATE,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    is_verified     BOOLEAN NOT NULL DEFAULT FALSE,
    invite_token    VARCHAR(255),
    invite_expires  TIMESTAMPTZ,
    reset_token     VARCHAR(255),
    reset_expires   TIMESTAMPTZ,
    last_login      TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_user_org   ON users(org_id);
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_user_team  ON users(team_id);

-- ── SHIFT TEMPLATES ────────────────────────────────────────────────
CREATE TABLE shift_templates (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id      UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name        VARCHAR(100) NOT NULL,
    code        VARCHAR(10)  NOT NULL,
    start_time  TIME NOT NULL,
    end_time    TIME NOT NULL,
    color       VARCHAR(30) NOT NULL DEFAULT '#3b82f6',
    is_overnight BOOLEAN NOT NULL DEFAULT FALSE,
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_shift_tmpl_org ON shift_templates(org_id);

-- ── LEAVE POLICIES ─────────────────────────────────────────────────
CREATE TABLE leave_policies (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id          UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    name            VARCHAR(100) NOT NULL,
    code            VARCHAR(30)  NOT NULL,
    days_per_year   INTEGER NOT NULL DEFAULT 0,
    carry_forward   BOOLEAN NOT NULL DEFAULT FALSE,
    max_carry       INTEGER DEFAULT 0,
    requires_doc    BOOLEAN NOT NULL DEFAULT FALSE,
    is_active       BOOLEAN NOT NULL DEFAULT TRUE,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── LEAVE BALANCES ─────────────────────────────────────────────────
CREATE TABLE leave_balances (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id     UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    policy_id   UUID NOT NULL REFERENCES leave_policies(id),
    year        INTEGER NOT NULL,
    allocated   NUMERIC(5,1) NOT NULL DEFAULT 0,
    used        NUMERIC(5,1) NOT NULL DEFAULT 0,
    pending     NUMERIC(5,1) NOT NULL DEFAULT 0,
    UNIQUE(user_id, policy_id, year)
);
CREATE INDEX idx_leave_bal_user ON leave_balances(user_id);

-- ── HOLIDAYS ───────────────────────────────────────────────────────
CREATE TABLE holidays (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id      UUID NOT NULL REFERENCES organizations(id),
    name        VARCHAR(200) NOT NULL,
    date        DATE NOT NULL,
    type        VARCHAR(50) NOT NULL DEFAULT 'NATIONAL',
    is_mandatory BOOLEAN NOT NULL DEFAULT TRUE,
    UNIQUE(org_id, date)
);

-- ── ROSTERS ────────────────────────────────────────────────────────
CREATE TABLE rosters (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id          UUID NOT NULL REFERENCES organizations(id),
    team_id         UUID REFERENCES teams(id),
    month           INTEGER NOT NULL CHECK (month BETWEEN 1 AND 12),
    year            INTEGER NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'DRAFT',
    published_by    UUID REFERENCES users(id),
    published_at    TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(team_id, month, year)
);
CREATE INDEX idx_roster_team ON rosters(team_id);

-- ── ROSTER ENTRIES ─────────────────────────────────────────────────
CREATE TABLE roster_entries (
    id                  UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    roster_id           UUID NOT NULL REFERENCES rosters(id) ON DELETE CASCADE,
    user_id             UUID NOT NULL REFERENCES users(id),
    entry_date          DATE NOT NULL,
    shift_template_id   UUID REFERENCES shift_templates(id),
    shift_type          VARCHAR(20) NOT NULL DEFAULT 'OFF',
    work_mode           VARCHAR(10) NOT NULL DEFAULT 'WFH',
    notes               TEXT,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE(roster_id, user_id, entry_date)
);
CREATE INDEX idx_roster_entry_user ON roster_entries(user_id, entry_date);

-- ── LEAVE REQUESTS ─────────────────────────────────────────────────
CREATE TABLE leave_requests (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id),
    policy_id       UUID NOT NULL REFERENCES leave_policies(id),
    from_date       DATE NOT NULL,
    to_date         DATE NOT NULL,
    half_day        VARCHAR(20) NOT NULL DEFAULT 'NONE',
    days_count      NUMERIC(4,1) NOT NULL,
    reason          TEXT,
    backup_user_id  UUID REFERENCES users(id),
    status          VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    impact_level    VARCHAR(20) DEFAULT 'LOW',
    approved_by     UUID REFERENCES users(id),
    approved_at     TIMESTAMPTZ,
    rejection_reason TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_leave_req_user   ON leave_requests(user_id);
CREATE INDEX idx_leave_req_status ON leave_requests(status);

-- ── SHIFT SWAPS ────────────────────────────────────────────────────
CREATE TABLE shift_swaps (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    requester_id    UUID NOT NULL REFERENCES users(id),
    target_id       UUID NOT NULL REFERENCES users(id),
    requester_date  DATE NOT NULL,
    target_date     DATE NOT NULL,
    message         TEXT,
    status          VARCHAR(20) NOT NULL DEFAULT 'PENDING',
    approved_by     UUID REFERENCES users(id),
    approved_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── VIOLATIONS ─────────────────────────────────────────────────────
CREATE TABLE violations (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id),
    roster_id       UUID REFERENCES rosters(id),
    violation_type  VARCHAR(100) NOT NULL,
    severity        VARCHAR(20) NOT NULL DEFAULT 'MEDIUM',
    description     TEXT NOT NULL,
    detected_date   DATE NOT NULL,
    status          VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    resolved_by     UUID REFERENCES users(id),
    resolved_at     TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── NOTIFICATIONS ──────────────────────────────────────────────────
CREATE TABLE notifications (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_id    UUID NOT NULL REFERENCES users(id),
    type            VARCHAR(50) NOT NULL,
    title           VARCHAR(200) NOT NULL,
    body            TEXT,
    is_read         BOOLEAN NOT NULL DEFAULT FALSE,
    action_url      VARCHAR(500),
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_notif_recipient ON notifications(recipient_id, is_read);

-- ── AUDIT LOG ──────────────────────────────────────────────────────
CREATE TABLE audit_log (
    id          UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    actor_id    UUID REFERENCES users(id),
    action      VARCHAR(100) NOT NULL,
    entity_type VARCHAR(100) NOT NULL,
    entity_id   UUID,
    before_val  JSONB,
    after_val   JSONB,
    ip_address  VARCHAR(50),
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_audit_entity ON audit_log(entity_type, entity_id);

-- ── ATTENDANCE ─────────────────────────────────────────────────────
CREATE TABLE attendance (
    id              UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id         UUID NOT NULL REFERENCES users(id),
    work_date       DATE NOT NULL,
    check_in        TIMESTAMPTZ,
    check_out       TIMESTAMPTZ,
    work_mode       VARCHAR(10) DEFAULT 'WFH',
    status          VARCHAR(30) NOT NULL DEFAULT 'PRESENT',
    late_minutes    INTEGER DEFAULT 0,
    ot_minutes      INTEGER DEFAULT 0,
    UNIQUE(user_id, work_date)
);
CREATE INDEX idx_attendance_user ON attendance(user_id, work_date);

-- ── TRIGGERS: updated_at ───────────────────────────────────────────
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$ BEGIN NEW.updated_at = NOW(); RETURN NEW; END; $$ LANGUAGE plpgsql;

DO $$ DECLARE t TEXT;
BEGIN
  FOR t IN SELECT unnest(ARRAY['organizations','departments','teams','users','rosters','roster_entries','leave_requests'])
  LOOP
    EXECUTE format('CREATE TRIGGER trg_%I_upd BEFORE UPDATE ON %I FOR EACH ROW EXECUTE FUNCTION set_updated_at()', t, t);
  END LOOP;
END $$;
