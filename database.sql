-- ============================================================
-- database.sql
-- Vistula Task Manager Extended – database structure
-- Run this whole file in Supabase: SQL Editor -> New query -> Run
-- ============================================================


-- ------------------------------------------------------------
-- 1. Table: categories  (the "one" side of the relationship)
-- ------------------------------------------------------------
CREATE TABLE categories (
    id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,  -- primary key, generated automatically
    name TEXT NOT NULL UNIQUE                               -- required, and no two categories with the same name
);


-- ------------------------------------------------------------
-- 2. Table: tasks  (the "many" side of the relationship)
-- ------------------------------------------------------------
CREATE TABLE tasks (
    id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,  -- primary key, generated automatically
    title       TEXT NOT NULL,                                    -- required
    description TEXT,                                             -- optional (can be NULL)
    completed   BOOLEAN NOT NULL DEFAULT false,                   -- default false
    category_id BIGINT NOT NULL REFERENCES categories(id),         -- FOREIGN KEY -> categories.id
    color       TEXT DEFAULT '#ffffff'                            -- colour of the task
);

-- One-to-many relationship:
--   one category  -> many tasks
--   one task      -> exactly one category (tasks.category_id)


-- ------------------------------------------------------------
-- 3. Example data
-- ------------------------------------------------------------
INSERT INTO categories (name) VALUES
    ('University'),
    ('Work'),
    ('Personal');

-- The first three categories get id 1, 2 and 3.
INSERT INTO tasks (title, description, completed, category_id) VALUES
    ('Finish database assignment', 'Create tables and foreign key', false, 1),
    ('Prepare for oral exam',      'Revise primary and foreign keys', false, 1),
    ('Send weekly report',         'Email the report to the manager', true,  2),
    ('Buy groceries',              'Milk, bread, rice',              false, 3);


-- ------------------------------------------------------------
-- 4. Row Level Security (RLS)
-- ------------------------------------------------------------
-- RLS is switched ON, then policies say exactly what the public
-- (anon) key may do. This is a demonstration database without
-- login, so the anon role may read, add, change and delete rows.

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks      ENABLE ROW LEVEL SECURITY;

-- categories: read and create (the app does not edit or delete categories)
CREATE POLICY "Public can read categories"
    ON categories FOR SELECT TO anon USING (true);

CREATE POLICY "Public can create categories"
    ON categories FOR INSERT TO anon WITH CHECK (true);

-- tasks: full CRUD
CREATE POLICY "Public can read tasks"
    ON tasks FOR SELECT TO anon USING (true);

CREATE POLICY "Public can create tasks"
    ON tasks FOR INSERT TO anon WITH CHECK (true);

CREATE POLICY "Public can update tasks"
    ON tasks FOR UPDATE TO anon USING (true) WITH CHECK (true);

CREATE POLICY "Public can delete tasks"
    ON tasks FOR DELETE TO anon USING (true);

-- Table permissions for the anon role (needed together with the policies)
GRANT SELECT, INSERT ON categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON tasks TO anon;


-- ------------------------------------------------------------
-- 5. Useful queries to practise (not needed by the app)
-- ------------------------------------------------------------
-- Tasks together with their category name (JOIN):
--   SELECT tasks.id, tasks.title, tasks.completed, categories.name AS category
--   FROM tasks
--   JOIN categories ON tasks.category_id = categories.id;
--
-- Incomplete University tasks:
--   SELECT * FROM tasks WHERE category_id = 1 AND completed = false;
--
-- Number of tasks in each category:
--   SELECT categories.name, COUNT(tasks.id) AS task_count
--   FROM categories
--   LEFT JOIN tasks ON tasks.category_id = categories.id
--   GROUP BY categories.name;
