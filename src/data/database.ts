import { open, DB } from '@op-engineering/op-sqlite';

// Open the database using op-sqlite
export const db: DB = open({
  name: 'plotbook.db',
  // You can specify an encryption key or location if needed in the future
});

const SCHEMA_QUERIES = [
  `PRAGMA journal_mode = WAL;`,
  `PRAGMA foreign_keys = ON;`,

  `CREATE TABLE IF NOT EXISTS users (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    name      TEXT NOT NULL,
    phone     TEXT NOT NULL UNIQUE,
    created_at TEXT DEFAULT (datetime('now'))
  );`,

  `CREATE TABLE IF NOT EXISTS colonies (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    name            TEXT NOT NULL,
    location        TEXT NOT NULL,
    description     TEXT,
    total_area      REAL,
    map_image_path  TEXT,
    map_width       INTEGER,
    map_height      INTEGER,
    created_by      INTEGER NOT NULL,
    created_at      TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (created_by) REFERENCES users(id)
  );`,

  `CREATE TABLE IF NOT EXISTS colony_members (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    colony_id  INTEGER NOT NULL,
    user_id    INTEGER NOT NULL,
    role       TEXT NOT NULL DEFAULT 'partner',
    joined_at  TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (colony_id) REFERENCES colonies(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id)   REFERENCES users(id)    ON DELETE CASCADE,
    UNIQUE (colony_id, user_id)
  );`,

  `CREATE TABLE IF NOT EXISTS plots (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    colony_id       INTEGER NOT NULL,
    plot_number     TEXT NOT NULL,
    area_sqft       REAL,
    status          TEXT NOT NULL DEFAULT 'available',
    polygon_coords  TEXT,
    created_at      TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (colony_id) REFERENCES colonies(id) ON DELETE CASCADE,
    UNIQUE (colony_id, plot_number)
  );`,

  `CREATE TABLE IF NOT EXISTS buyers (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT NOT NULL,
    phone      TEXT NOT NULL,
    address    TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );`,

  `CREATE TABLE IF NOT EXISTS allotments (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    plot_id         INTEGER NOT NULL UNIQUE,
    buyer_id        INTEGER NOT NULL,
    allotment_date  TEXT NOT NULL,
    notes           TEXT,
    created_at      TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (plot_id)  REFERENCES plots(id)  ON DELETE CASCADE,
    FOREIGN KEY (buyer_id) REFERENCES buyers(id)
  );`,

  `CREATE TABLE IF NOT EXISTS registry_steps (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    step_number INTEGER NOT NULL UNIQUE,
    step_name   TEXT NOT NULL
  );`,

  `CREATE TABLE IF NOT EXISTS registry_progress (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    allotment_id  INTEGER NOT NULL,
    step_id       INTEGER NOT NULL,
    status        TEXT NOT NULL DEFAULT 'pending',
    completed_at  TEXT,
    notes         TEXT,
    FOREIGN KEY (allotment_id) REFERENCES allotments(id) ON DELETE CASCADE,
    FOREIGN KEY (step_id)      REFERENCES registry_steps(id),
    UNIQUE (allotment_id, step_id)
  );`,

  `CREATE TABLE IF NOT EXISTS documents (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    name            TEXT NOT NULL,
    file_path       TEXT NOT NULL,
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
  );`,

  `CREATE TABLE IF NOT EXISTS buyer_notes (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    allotment_id  INTEGER NOT NULL,
    noted_by_id   INTEGER NOT NULL,
    note          TEXT NOT NULL,
    created_at    TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (allotment_id) REFERENCES allotments(id) ON DELETE CASCADE,
    FOREIGN KEY (noted_by_id)  REFERENCES users(id)
  );`,

  `CREATE INDEX IF NOT EXISTS idx_plots_colony     ON plots(colony_id);`,
  `CREATE INDEX IF NOT EXISTS idx_plots_status     ON plots(status);`,
  `CREATE INDEX IF NOT EXISTS idx_allotments_buyer ON allotments(buyer_id);`,
  `CREATE INDEX IF NOT EXISTS idx_reg_allotment    ON registry_progress(allotment_id);`,
  `CREATE INDEX IF NOT EXISTS idx_docs_allotment   ON documents(allotment_id);`,
  `CREATE INDEX IF NOT EXISTS idx_docs_plot        ON documents(plot_id);`
];

const SEED_QUERIES = [
  `INSERT OR IGNORE INTO registry_steps (step_number, step_name) VALUES
    (1, 'Token / Agreement'),
    (2, 'Stamp Duty'),
    (3, 'Presentation'),
    (4, 'Registration'),
    (5, 'Document Delivery');`
];

export const initDB = async (): Promise<void> => {
  try {
    console.log('[DB] Initializing Database...');

    // Execute all schema creation queries
    for (const query of SCHEMA_QUERIES) {
      await db.execute(query);
    }

    console.log('[DB] Schema created successfully.');

    // Execute seed queries to populate initial data
    for (const query of SEED_QUERIES) {
      await db.execute(query);
    }

    // Safely add dimensions column if not exists
    try {
      await db.execute('ALTER TABLE plots ADD COLUMN dimensions TEXT;');
    } catch (e) {
      // column likely already exists
    }

    console.log('[DB] Seed data populated successfully.');

  } catch (error) {
    console.error('[DB] Initialization error:', error);
    throw error;
  }
};
