export interface Column {
  name: string;
  type: string;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  isNullable: boolean;
  isUnique: boolean;
  defaultValue?: string;
  references?: { table: string; column: string };
}

export interface Table {
  name: string;
  columns: Column[];
}

export interface Relation {
  from: { table: string; column: string };
  to: { table: string; column: string };
}

export interface ParsedSchema {
  tables: Table[];
  relations: Relation[];
}

export function parseSQL(sql: string): ParsedSchema {
  const tables: Table[] = [];
  const relations: Relation[] = [];

  // Normalize: remove comments, collapse whitespace
  const cleaned = sql
    .replace(/--[^\n]*/g, "")
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .replace(/\s+/g, " ")
    .trim();

  // Match CREATE TABLE blocks
  const tableRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?(?:(?:public|"public")\.)?"?(\w+)"?\s*\(([\s\S]*?)\)\s*;/gi;
  let match;

  while ((match = tableRegex.exec(cleaned)) !== null) {
    const tableName = match[1];
    const body = match[2];
    const columns: Column[] = [];
    const tablePKs: string[] = [];
    const tableUniques: string[] = [];

    // Split by commas, but respect parentheses
    const parts = splitByComma(body);

    for (const part of parts) {
      const trimmed = part.trim();

      // Table-level PRIMARY KEY
      const pkMatch = trimmed.match(/^PRIMARY\s+KEY\s*\(([^)]+)\)/i);
      if (pkMatch) {
        pkMatch[1].split(",").forEach((c) => tablePKs.push(c.trim().replace(/"/g, "")));
        continue;
      }

      // Table-level UNIQUE
      const uniqMatch = trimmed.match(/^UNIQUE\s*\(([^)]+)\)/i);
      if (uniqMatch) {
        uniqMatch[1].split(",").forEach((c) => tableUniques.push(c.trim().replace(/"/g, "")));
        continue;
      }

      // Table-level FOREIGN KEY
      const fkMatch = trimmed.match(
        /^(?:CONSTRAINT\s+\w+\s+)?FOREIGN\s+KEY\s*\("?(\w+)"?\)\s+REFERENCES\s+"?(\w+)"?\s*\("?(\w+)"?\)/i
      );
      if (fkMatch) {
        relations.push({
          from: { table: tableName, column: fkMatch[1] },
          to: { table: fkMatch[2], column: fkMatch[3] },
        });
        // Mark column as FK
        const col = columns.find((c) => c.name === fkMatch[1]);
        if (col) {
          col.isForeignKey = true;
          col.references = { table: fkMatch[2], column: fkMatch[3] };
        }
        continue;
      }

      // CONSTRAINT or CHECK — skip
      if (/^(?:CONSTRAINT|CHECK)\b/i.test(trimmed)) continue;

      // Column definition
      const colMatch = trimmed.match(/^"?(\w+)"?\s+(\S+(?:\([^)]*\))?(?:\s+\[\])?)(.*)$/i);
      if (!colMatch) continue;

      const colName = colMatch[1];
      const colType = colMatch[2].toUpperCase();
      const rest = colMatch[3] || "";

      const isPK = /PRIMARY\s+KEY/i.test(rest);
      const isFK = /REFERENCES/i.test(rest);
      const isNullable = !/NOT\s+NULL/i.test(rest);
      const isUnique = /UNIQUE/i.test(rest);
      const defaultMatch = rest.match(/DEFAULT\s+(.+?)(?:\s+(?:NOT|NULL|PRIMARY|UNIQUE|REFERENCES|CHECK|CONSTRAINT)|$)/i);

      const col: Column = {
        name: colName,
        type: colType,
        isPrimaryKey: isPK,
        isForeignKey: isFK,
        isNullable: isNullable && !isPK,
        isUnique,
        defaultValue: defaultMatch ? defaultMatch[1].trim() : undefined,
      };

      // Inline REFERENCES
      if (isFK) {
        const refMatch = rest.match(/REFERENCES\s+"?(\w+)"?\s*\("?(\w+)"?\)/i);
        if (refMatch) {
          col.references = { table: refMatch[1], column: refMatch[2] };
          relations.push({
            from: { table: tableName, column: colName },
            to: { table: refMatch[1], column: refMatch[2] },
          });
        }
      }

      if (isPK) tablePKs.push(colName);
      columns.push(col);
    }

    // Apply table-level PKs/uniques
    for (const col of columns) {
      if (tablePKs.includes(col.name)) col.isPrimaryKey = true;
      if (tableUniques.includes(col.name)) col.isUnique = true;
    }

    tables.push({ name: tableName, columns });
  }

  // Also parse ALTER TABLE ... ADD FOREIGN KEY
  const alterFKRegex =
    /ALTER\s+TABLE\s+(?:(?:public|"public")\.)?"?(\w+)"?\s+ADD\s+(?:CONSTRAINT\s+\w+\s+)?FOREIGN\s+KEY\s*\("?(\w+)"?\)\s+REFERENCES\s+"?(\w+)"?\s*\("?(\w+)"?\)/gi;
  while ((match = alterFKRegex.exec(cleaned)) !== null) {
    relations.push({
      from: { table: match[1], column: match[2] },
      to: { table: match[3], column: match[4] },
    });
    const table = tables.find((t) => t.name === match![1]);
    const col = table?.columns.find((c) => c.name === match![2]);
    if (col) {
      col.isForeignKey = true;
      col.references = { table: match[3], column: match[4] };
    }
  }

  return { tables, relations };
}

function splitByComma(str: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let current = "";

  for (const char of str) {
    if (char === "(") depth++;
    else if (char === ")") depth--;

    if (char === "," && depth === 0) {
      parts.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  if (current.trim()) parts.push(current);
  return parts;
}

// Example SQL for demo
export const EXAMPLE_SQL = `-- Supabase e-commerce schema

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  avatar_url TEXT,
  role TEXT NOT NULL DEFAULT 'customer',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE categories (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  slug TEXT NOT NULL UNIQUE,
  description TEXT,
  parent_id INTEGER REFERENCES categories(id)
);

CREATE TABLE products (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  description TEXT,
  price NUMERIC(10,2) NOT NULL,
  stock INTEGER NOT NULL DEFAULT 0,
  category_id INTEGER NOT NULL REFERENCES categories(id),
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id),
  status TEXT NOT NULL DEFAULT 'pending',
  total NUMERIC(10,2) NOT NULL,
  shipping_address JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id UUID NOT NULL REFERENCES orders(id),
  product_id UUID NOT NULL REFERENCES products(id),
  quantity INTEGER NOT NULL DEFAULT 1,
  unit_price NUMERIC(10,2) NOT NULL
);

CREATE TABLE reviews (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  product_id UUID NOT NULL REFERENCES products(id),
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, product_id)
);`;
