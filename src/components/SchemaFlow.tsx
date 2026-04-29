"use client";

import { useCallback, useMemo } from "react";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  type Node,
  type Edge,
  type NodeProps,
  Handle,
  Position,
  MarkerType,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import type { ParsedSchema, Column } from "@/lib/sql-parser";

// ─── Custom Table Node ───
function TableNode({ data }: NodeProps) {
  const { label, columns } = data as { label: string; columns: Column[] };

  return (
    <div className="bg-[#1a1a22] border border-white/10 rounded-xl shadow-2xl min-w-[220px] overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-orange-500/20 to-amber-500/10 px-4 py-2.5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <svg className="w-3.5 h-3.5 text-orange-400" fill="currentColor" viewBox="0 0 20 20">
            <path d="M2 4.5A2.5 2.5 0 014.5 2h11A2.5 2.5 0 0118 4.5v11a2.5 2.5 0 01-2.5 2.5h-11A2.5 2.5 0 012 15.5v-11z" />
          </svg>
          <span className="text-sm font-bold text-white tracking-wide">{label}</span>
        </div>
      </div>

      {/* Columns */}
      <div className="divide-y divide-white/[0.04]">
        {(columns as Column[]).map((col, i) => (
          <div
            key={col.name}
            className="relative px-4 py-1.5 flex items-center gap-2 text-xs hover:bg-white/[0.03] transition-colors"
          >
            <Handle
              type="target"
              position={Position.Left}
              id={`${col.name}-target`}
              style={{ left: -4, width: 8, height: 8, background: col.isForeignKey ? "#3b82f6" : "transparent", border: "none" }}
            />
            <Handle
              type="source"
              position={Position.Right}
              id={`${col.name}-source`}
              style={{ right: -4, width: 8, height: 8, background: col.isPrimaryKey ? "#f97316" : "transparent", border: "none" }}
            />

            {/* Key icons */}
            <span className="w-4 text-center shrink-0">
              {col.isPrimaryKey ? (
                <span className="text-orange-400" title="Primary Key">🔑</span>
              ) : col.isForeignKey ? (
                <span className="text-blue-400" title="Foreign Key">🔗</span>
              ) : (
                <span className="text-white/15">·</span>
              )}
            </span>

            <span className={`font-medium ${col.isPrimaryKey ? "text-orange-300" : col.isForeignKey ? "text-blue-300" : "text-white/70"}`}>
              {col.name}
            </span>

            <span className="ml-auto text-white/25 font-mono text-[10px]">
              {col.type}
            </span>

            {!col.isNullable && (
              <span className="text-red-400/60 text-[9px]" title="NOT NULL">*</span>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

const nodeTypes = { table: TableNode };

// ─── Layout ───
function layoutTables(schema: ParsedSchema): { nodes: Node[]; edges: Edge[] } {
  const cols = Math.ceil(Math.sqrt(schema.tables.length));
  const spacingX = 320;
  const spacingY = 280;

  const nodes: Node[] = schema.tables.map((table, i) => ({
    id: table.name,
    type: "table",
    position: {
      x: (i % cols) * spacingX + Math.random() * 20,
      y: Math.floor(i / cols) * spacingY + Math.random() * 20,
    },
    data: { label: table.name, columns: table.columns },
  }));

  const edges: Edge[] = schema.relations.map((rel, i) => ({
    id: `e-${i}`,
    source: rel.from.table,
    target: rel.to.table,
    sourceHandle: `${rel.from.column}-source`,
    targetHandle: `${rel.to.column}-target`,
    type: "smoothstep",
    animated: true,
    style: { stroke: "#3b82f6", strokeWidth: 1.5 },
    markerEnd: { type: MarkerType.ArrowClosed, color: "#3b82f6", width: 16, height: 16 },
    label: `${rel.from.column} → ${rel.to.column}`,
    labelStyle: { fontSize: 9, fill: "#a1a1aa", fontFamily: "monospace" },
    labelBgStyle: { fill: "#09090b", fillOpacity: 0.8 },
    labelBgPadding: [4, 2] as [number, number],
  }));

  return { nodes, edges };
}

export default function SchemaFlow({ schema }: { schema: ParsedSchema }) {
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => layoutTables(schema),
    [schema]
  );

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  return (
    <div className="w-full h-[600px] rounded-2xl border border-white/[0.08] overflow-hidden bg-[#0a0a0f]">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.3}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#ffffff08" gap={20} />
        <Controls
          showInteractive={false}
          style={{ background: "#18181b", borderColor: "#27272a", borderRadius: 12 }}
        />
        <MiniMap
          nodeColor="#27272a"
          maskColor="rgba(0,0,0,0.7)"
          style={{ background: "#0f0f13", borderColor: "#27272a", borderRadius: 12 }}
        />
      </ReactFlow>
    </div>
  );
}
