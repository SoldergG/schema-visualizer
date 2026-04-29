# Schema Visualizer — SQL to ER Diagram

Paste your SQL schema and instantly generate an interactive entity-relationship diagram. Drag tables around, zoom, pan. Supports **PostgreSQL**, **Supabase**, and standard SQL.

## Features

- **SQL Parser** — extracts tables, columns, types, primary keys, foreign keys, constraints
- **Interactive ER Diagram** — powered by React Flow with drag-and-drop, zoom, pan
- **Relation arrows** — animated edges showing foreign key relationships with labels
- **Table nodes** — custom nodes with column details, type badges, PK/FK icons
- **Mini map** — bird's-eye view for large schemas
- **Example schema** — one-click demo with a 6-table e-commerce schema
- **Dark theme** — clean dark UI that matches Supabase's aesthetic
- **No backend** — everything runs client-side, your SQL never leaves the browser

## Supported SQL Syntax

- `CREATE TABLE` with inline column definitions
- Inline `PRIMARY KEY`, `NOT NULL`, `UNIQUE`, `DEFAULT`
- Inline `REFERENCES table(column)` for foreign keys
- Table-level `PRIMARY KEY(...)`, `FOREIGN KEY(...) REFERENCES`
- `ALTER TABLE ... ADD FOREIGN KEY`
- Schema-qualified names (`public.table_name`)
- SQL comments (`--` and `/* */`)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | [Next.js 15](https://nextjs.org) App Router |
| Language | TypeScript |
| Styling | [Tailwind CSS v4](https://tailwindcss.com) |
| Diagrams | [React Flow](https://reactflow.dev) (@xyflow/react) |
| Fonts | Geist Sans + Geist Mono via `next/font` |

## Getting Started

```bash
git clone https://github.com/SoldergG/schema-visualizer.git
cd schema-visualizer
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## How It Works

1. Paste your SQL `CREATE TABLE` statements into the textarea
2. Click **Visualize Schema**
3. The parser extracts tables, columns, types, and relationships
4. React Flow renders an interactive ER diagram
5. Drag tables to rearrange, scroll to zoom, use mini-map for navigation

## License

MIT

---

Built by [Lucas Salvador](https://github.com/SoldergG) · Portugal
