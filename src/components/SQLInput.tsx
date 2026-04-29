"use client";

import { useState } from "react";
import { EXAMPLE_SQL } from "@/lib/sql-parser";

interface Props {
  onParse: (sql: string) => void;
  tableCount: number;
  relationCount: number;
}

export default function SQLInput({ onParse, tableCount, relationCount }: Props) {
  const [sql, setSql] = useState("");

  const loadExample = () => {
    setSql(EXAMPLE_SQL);
    onParse(EXAMPLE_SQL);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium text-white/60">
          Paste your SQL schema
        </label>
        <button
          onClick={loadExample}
          className="text-xs px-3 py-1.5 rounded-lg border border-white/10 text-white/40 hover:text-white hover:border-orange-500/30 hover:bg-orange-500/10 transition-all"
        >
          Load example
        </button>
      </div>

      <textarea
        value={sql}
        onChange={(e) => setSql(e.target.value)}
        placeholder={`CREATE TABLE users (\n  id UUID PRIMARY KEY,\n  email TEXT NOT NULL UNIQUE,\n  ...\n);`}
        className="w-full h-48 p-4 rounded-xl bg-[#0f0f13] border border-white/[0.08] text-sm text-white/80 font-mono placeholder:text-white/15 focus:outline-none focus:border-orange-500/40 resize-y transition-colors"
        spellCheck={false}
      />

      <div className="flex items-center gap-3">
        <button
          onClick={() => onParse(sql)}
          disabled={!sql.trim()}
          className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
        >
          Visualize Schema
        </button>

        {tableCount > 0 && (
          <span className="text-xs text-white/30">
            {tableCount} table{tableCount !== 1 ? "s" : ""} · {relationCount} relation{relationCount !== 1 ? "s" : ""}
          </span>
        )}
      </div>
    </div>
  );
}
