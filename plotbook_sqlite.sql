-- PlotBook SQLite Schema (Demo / Prototype)
-- Run: sqlite3 plotbook.db < plotbook_sqlite.sql

PRAGMA journal_mode = WAL;
PRAGMA foreign_keys = ON;

-- ─── Users ────────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
  id        INTEGER PRIMARY KEY AUTOINCREMENT,
  name      TEXT NOT NULL,
  phone     TEXT NOT NULL UNIQUE,
  created_at TEXT DEFAULT (datetime('now'))
);

-- ─── Colonies ─────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS colonies (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  name            TEXT NOT NULL,
  location        TEXT NOT NULL,
  description     TEXT,
  total_area      REAL,
  map_image_path  TEXT,         -- local file path or R2 key
  map_width       INTEGER,
  map_height      INTEGER,
  created_by      INTEGER NOT NULL,
  created_at      TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (created_by) REFERENCES users(id)
);

-- ─── Colony Members ───────────────────────────────────────────────────────────

-- role: 'owner' | 'partner' | 'viewer'
CREATE TABLE IF NOT EXISTS colony_members (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  colony_id  INTEGER NOT NULL,
  user_id    INTEGER NOT NULL,
  role       TEXT NOT NULL DEFAULT 'partner',
  joined_at  TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (colony_id) REFERENCES colonies(id) ON DELETE CASCADE,
  FOREIGN KEY (user_id)   REFERENCES users(id)    ON DELETE CASCADE,
  UNIQUE (colony_id, user_id)
);

-- ─── Plots ────────────────────────────────────────────────────────────────────

-- status: 'available' | 'reserved' | 'sold' | 'registry_pending' | 'registry_done'
-- polygon_coords: JSON string → [{"x":0.12,"y":0.34}, ...]  (relative 0–1 coords)
CREATE TABLE IF NOT EXISTS plots (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  colony_id       INTEGER NOT NULL,
  plot_number     TEXT NOT NULL,
  area_sqft       REAL,
  status          TEXT NOT NULL DEFAULT 'available',
  polygon_coords  TEXT,         -- JSON string
  created_at      TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (colony_id) REFERENCES colonies(id) ON DELETE CASCADE,
  UNIQUE (colony_id, plot_number)
);

-- ─── Buyers ───────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS buyers (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  name       TEXT NOT NULL,
  phone      TEXT NOT NULL,
  address    TEXT,
  created_at TEXT DEFAULT (datetime('now'))
);

-- ─── Allotments (Buyer ↔ Plot) ────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS allotments (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  plot_id         INTEGER NOT NULL UNIQUE,   -- one buyer per plot
  buyer_id        INTEGER NOT NULL,
  allotment_date  TEXT NOT NULL,
  notes           TEXT,
  created_at      TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (plot_id)  REFERENCES plots(id)  ON DELETE CASCADE,
  FOREIGN KEY (buyer_id) REFERENCES buyers(id)
);

-- ─── Registry Steps (Seed Data) ───────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS registry_steps (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  step_number INTEGER NOT NULL UNIQUE,
  step_name   TEXT NOT NULL
);

INSERT OR IGNORE INTO registry_steps (step_number, step_name) VALUES
  (1, 'Token / Agreement'),
  (2, 'Stamp Duty'),
  (3, 'Presentation'),
  (4, 'Registration'),
  (5, 'Document Delivery');

-- ─── Registry Progress ────────────────────────────────────────────────────────

-- status: 'pending' | 'in_progress' | 'done'
CREATE TABLE IF NOT EXISTS registry_progress (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  allotment_id  INTEGER NOT NULL,
  step_id       INTEGER NOT NULL,
  status        TEXT NOT NULL DEFAULT 'pending',
  completed_at  TEXT,
  notes         TEXT,
  FOREIGN KEY (allotment_id) REFERENCES allotments(id) ON DELETE CASCADE,
  FOREIGN KEY (step_id)      REFERENCES registry_steps(id),
  UNIQUE (allotment_id, step_id)
);

-- ─── Documents ────────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS documents (
  id              INTEGER PRIMARY KEY AUTOINCREMENT,
  name            TEXT NOT NULL,
  file_path       TEXT NOT NULL,   -- local path or R2 key
  file_type       TEXT,
  uploaded_by_id  INTEGER NOT NULL,
  colony_id       INTEGER,
  plot_id         INTEGER,
  allotment_id    INTEGER,
  created_at      TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (uploaded_by_id) REFERENCES users(id),
  FOREIGN KEY (colony_id)      REFERENCES colonies(id)   ON DELETE SET NULL,
  FOREIGN KEY (plot_id)        REFERENCES plots(id)      ON DELETE SET NULL,
  FOREIGN KEY (allotment_id)   REFERENCES allotments(id) ON DELETE SET NULL
);

-- ─── Buyer Notes ──────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS buyer_notes (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  allotment_id  INTEGER NOT NULL,
  noted_by_id   INTEGER NOT NULL,
  note          TEXT NOT NULL,
  created_at    TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (allotment_id) REFERENCES allotments(id) ON DELETE CASCADE,
  FOREIGN KEY (noted_by_id)  REFERENCES users(id)
);

-- ─── Indexes ──────────────────────────────────────────────────────────────────

CREATE INDEX IF NOT EXISTS idx_plots_colony     ON plots(colony_id);
CREATE INDEX IF NOT EXISTS idx_plots_status     ON plots(status);
CREATE INDEX IF NOT EXISTS idx_allotments_buyer ON allotments(buyer_id);
CREATE INDEX IF NOT EXISTS idx_reg_allotment    ON registry_progress(allotment_id);
CREATE INDEX IF NOT EXISTS idx_docs_allotment   ON documents(allotment_id);
CREATE INDEX IF NOT EXISTS idx_docs_plot        ON documents(plot_id);

-- ─── Demo Seed Data ───────────────────────────────────────────────────────────

INSERT OR IGNORE INTO users (id, name, phone) VALUES
  (1, 'Ramesh Sharma', '9876543210'),
  (2, 'Suresh Gupta',  '9876543211');

INSERT OR IGNORE INTO colonies (id, name, location, description, created_by) VALUES
  (1, 'Green Valley Colony', 'Jagatpura, Jaipur', 'Premium plots near highway', 1),
  (2, 'Shree Nagar Phase 2', 'Mansarovar, Jaipur', '120 plots residential colony', 1);

INSERT OR IGNORE INTO colony_members (colony_id, user_id, role) VALUES
  (1, 1, 'owner'),
  (1, 2, 'partner'),
  (2, 1, 'owner');

INSERT OR IGNORE INTO buyers (id, name, phone, address) VALUES
  (1, 'Manoj Verma',   '9812345678', 'Tonk Road, Jaipur'),
  (2, 'Priya Agarwal', '9823456789', 'C-Scheme, Jaipur'),
  (3, 'Rakesh Joshi',  '9834567890', 'Vaishali Nagar, Jaipur');

INSERT OR IGNORE INTO plots (id, colony_id, plot_number, area_sqft, status) VALUES
  (1, 1, 'A-01', 1200, 'registry_done'),
  (2, 1, 'A-02', 1200, 'registry_pending'),
  (3, 1, 'A-03', 1500, 'sold'),
  (4, 1, 'A-04', 1200, 'available'),
  (5, 1, 'A-05', 1200, 'available'),
  (6, 2, 'B-01', 2000, 'sold'),
  (7, 2, 'B-02', 2000, 'available');

INSERT OR IGNORE INTO allotments (id, plot_id, buyer_id, allotment_date) VALUES
  (1, 1, 1, '2024-11-01'),
  (2, 2, 2, '2024-12-15'),
  (3, 3, 3, '2025-01-10'),
  (4, 6, 1, '2025-02-20');

INSERT OR IGNORE INTO registry_progress (allotment_id, step_id, status, completed_at) VALUES
  (1, 1, 'done',       '2024-11-05'),
  (1, 2, 'done',       '2024-11-12'),
  (1, 3, 'done',       '2024-11-20'),
  (1, 4, 'done',       '2024-12-01'),
  (1, 5, 'done',       '2024-12-10'),
  (2, 1, 'done',       '2024-12-20'),
  (2, 2, 'done',       '2025-01-05'),
  (2, 3, 'in_progress', NULL),
  (2, 4, 'pending',    NULL),
  (2, 5, 'pending',    NULL),
  (3, 1, 'done',       '2025-01-15'),
  (3, 2, 'pending',    NULL),
  (3, 3, 'pending',    NULL),
  (3, 4, 'pending',    NULL),
  (3, 5, 'pending',    NULL);
