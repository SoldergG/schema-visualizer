"use client";

import { useState, useCallback } from "react";
import dynamic from "next/dynamic";
import SQLInput from "./SQLInput";
import { parseSQL, type ParsedSchema } from "@/lib/sql-parser";

const SchemaFlow = dynamic(() => import("./SchemaFlow"), { ssr: false });

export default function Visualizer() {
  const [schema, setSchema] = useState<ParsedSchema | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleParse = useCallback((sql: string) => {
    setError(null);
    try {
      const result = parseSQL(sql);
      if (result.tables.length === 0) {
        setError("No CREATE TABLE statements found. Make sure your SQL uses standard CREATE TABLE syntax.");
        setSchema(null);
        return;
      }
      setSchema(result);
    } catch {
      setError("Failed to parse SQL. Check your syntax and try again.");
      setSchema(null);
    }
  }, []);

  return (
    <div className="space-y-8">
      <SQLInput
        onParse={handleParse}
        tableCount={schema?.tables.length ?? 0}
        relationCount={schema?.relations.length ?? 0}
      />

      {error && (
        <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-sm text-red-300">
          {error}
        </div>
      )}

      {schema && schema.tables.length > 0 && (
        <div className="fade-in">
          {/* Stats bar */}
          <div className="flex flex-wrap gap-4 mb-4">
            {schema.tables.map((t) => (
              <div
                key={t.name}
                className="text-xs px-3 py-1.5 rounded-lg bg-white/[0.04] border border-white/[0.06] text-white/40"
              >
                <span className="text-orange-400 font-medium">{t.name}</span>
                <span className="ml-2 text-white/20">{t.columns.length} cols</span>
              </div>
            ))}
          </div>

          {/* Diagram */}
          <SchemaFlow schema={schema} />

          {/* Legend */}
          <div className="flex flex-wrap gap-6 mt-4 text-xs text-white/30">
            <span className="flex items-center gap-2">
              <span>🔑</span> Primary Key
            </span>
            <span className="flex items-center gap-2">
              <span>🔗</span> Foreign Key
            </span>
            <span className="flex items-center gap-2">
              <span className="text-red-400">*</span> NOT NULL
            </span>
            <span className="flex items-center gap-2">
              <span className="w-4 h-0.5 bg-blue-500 rounded" /> Relation
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
