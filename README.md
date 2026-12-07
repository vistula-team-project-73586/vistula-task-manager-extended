# Vistula Task Manager Extended

**Student ID:** 73586

**Live application:** https://vistula-team-project-73586.github.io/vistula-task-manager-extended/

**Statistics page:** https://vistula-team-project-73586.github.io/vistula-task-manager-extended/statistics.html

**Application info:** https://vistula-team-project-73586.github.io/vistula-task-manager-extended/info.json

A task manager built with HTML, CSS and JavaScript. Data is stored in Supabase (PostgreSQL) and the page talks to it through the Supabase REST API using `fetch()`. There is no separate backend server. The app is hosted on GitHub Pages.

## Features

- Display, create, edit and delete tasks
- Mark tasks as completed or incomplete
- Display and create categories
- Assign a category to a task and change it later (Edit)
- Category name shown next to every task
- Filter tasks by category and by completion status (both filters can be combined, e.g. only incomplete University tasks)
- Statistics page (made by my partner through a Pull Request)

## Files

| File | Purpose |
|------|---------|
| `index.html` | Main page (structure) |
| `style.css` | Styles |
| `app.js` | All logic: REST API requests and displaying data |
| `statistics.html` | Statistics page (added by partner via Pull Request) |
| `config.json` | Public Supabase configuration (URL + publishable key) |
| `info.json` | Application information (student ID, name, version) |
| `database.sql` | SQL that creates the tables, relationship, example data and RLS policies |

## Database structure

### Table `categories`

| Column | Type | Rules |
|--------|------|-------|
| `id` | BIGINT | Primary key, generated automatically |
| `name` | TEXT | Required (NOT NULL), unique (no two categories with the same name) |

### Table `tasks`

| Column | Type | Rules |
|--------|------|-------|
| `id` | BIGINT | Primary key, generated automatically |
| `title` | TEXT | Required (NOT NULL) |
| `description` | TEXT | Optional |
| `completed` | BOOLEAN | Default `false` |
| `category_id` | BIGINT | Foreign key → `categories.id` |

## Relationship between tasks and categories

This is a **one-to-many** relationship:

- one category can have **many** tasks,
- each task belongs to exactly **one** category.

The link is the column `tasks.category_id`. It is a **foreign key**: its value must be an `id` that exists in the `categories` table. The database will reject a task with a `category_id` that does not exist.

```
categories (1) ───────< tasks (many)
   id  <───────────────── category_id
```

Because of this foreign key, Supabase can join the tables automatically: `select=*,categories(name)` returns each task together with the name of its category.

## Row Level Security

RLS is enabled on both tables. Policies allow the public (`anon`) role to read and create categories, and to read, create, update and delete tasks. This is a demonstration database. Only the **publishable (public)** key is in `config.json`. Secret keys, service role keys and database passwords are not published.

## Example REST API requests

Base URL: `https://YOUR-PROJECT-ID.supabase.co/rest/v1`
Every request sends the header `apikey: <publishable key>`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/categories?select=*` | Retrieve all categories |
| POST | `/categories` | Create a category |
| GET | `/tasks?select=*,categories(name)` | Retrieve tasks together with category names |
| GET | `/tasks?category_id=eq.1` | Retrieve tasks from category 1 (University) |
| GET | `/tasks?completed=eq.false` | Retrieve incomplete tasks |
| PATCH | `/tasks?id=eq.1` | Update task 1, including its category |

Example bodies:

```json
POST /categories
{ "name": "Hobby" }
```

```json
PATCH /tasks?id=eq.1
{ "title": "Finish database assignment", "description": "Updated", "category_id": 2 }
```

Combined filter used by the app (incomplete University tasks):

```
GET /tasks?select=*,categories(name)&category_id=eq.1&completed=eq.false
```

The main page shows the last GET request under "Filter Tasks", so the requests can be seen while using the app.

## Pull Requests

## Pull Requests

- Statistics page added to my repository by my partner (72865): https://github.com/vistula-team-project-73586/vistula-task-manager-extended/pull/1
- Statistics page I added to my partner's repository: https://github.com/vistula-team-project-72865/vistula-task-manager-extended/pull/1
