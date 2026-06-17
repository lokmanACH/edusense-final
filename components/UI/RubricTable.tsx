"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, Trash2, X, GripVertical } from "lucide-react";

interface RubricRow {
  id: string;
  exercise: string;
  question: string;
  pts: string;
  criteria: string;
}

interface RubricTableProps {
  /** Called whenever rows change, so the parent can persist or pass to API */
  onChange?: (rows: RubricRow[]) => void;
  /** Initial rows (e.g. loaded from backend) */
  initialRows?: RubricRow[];
}

const PLACEHOLDER: RubricRow[] = [
  { id: "1", exercise: "Exercise 1", question: "Q1", pts: "4",  criteria: "Criterion 1-1" },
  { id: "2", exercise: "Exercise 1", question: "Q2", pts: "6",  criteria: "Criterion 1-2" },
  { id: "3", exercise: "Exercise 2", question: "Q1", pts: "5",  criteria: "Criterion 2-1" },
];

const uid = () => Math.random().toString(36).slice(2, 9);

export default function RubricTable({ onChange, initialRows }: RubricTableProps) {
  const [rows, setRows] = useState<RubricRow[]>(initialRows ?? PLACEHOLDER);
  const newRowRef = useRef<HTMLTableRowElement | null>(null);

  const total = rows.reduce((s, r) => s + (parseFloat(r.pts) || 0), 0);

  const update = (id: string, field: keyof RubricRow, value: string) => {
    setRows(prev => {
      const next = prev.map(r => r.id === id ? { ...r, [field]: value } : r);
      onChange?.(next);
      return next;
    });
  };

  const addRow = () => {
    const newRow: RubricRow = { id: uid(), exercise: "", question: "", pts: "", criteria: "" };
    setRows(prev => {
      const next = [...prev, newRow];
      onChange?.(next);
      return next;
    });
    // Focus first cell of new row after render
    setTimeout(() => newRowRef.current?.querySelector<HTMLElement>("[contenteditable]")?.focus(), 30);
  };

  const deleteRow = (id: string) => {
    setRows(prev => {
      const next = prev.filter(r => r.id !== id);
      onChange?.(next);
      return next;
    });
  };

  const clearAll = () => {
    if (rows.length === 0 || window.confirm("Clear all rubric rows?")) {
      setRows([]);
      onChange?.([]);
    }
  };

  return (
    <div className="space-y-3">
      {/* Toolbar */}
      <div className="flex items-center gap-2">
        <button
          onClick={addRow}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl bg-secondary text-white hover:opacity-90 transition-opacity"
        >
          <Plus size={13} /> Add row
        </button>
        <button
          onClick={clearAll}
          className="flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl border border-primary/20 text-primary/60 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all"
        >
          <Trash2 size={13} /> Clear
        </button>
        <div className="ml-auto text-xs text-primary/50 bg-primary/5 border border-primary/10 rounded-lg px-3 py-1.5">
          Total: <span className="font-bold text-primary">{total % 1 === 0 ? total : total.toFixed(1)}</span> pts
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-primary/15">
        <table className="w-full border-collapse text-sm" style={{ tableLayout: "fixed" }}>
          <colgroup>
            <col style={{ width: "5%" }} />  {/* drag handle */}
            <col style={{ width: "17%" }} />  {/* exercise */}
            <col style={{ width: "17%" }} />  {/* question */}
            <col style={{ width: "11%" }} />  {/* pts */}
            <col style={{ width: "44%" }} />  {/* criteria */}
            <col style={{ width: "6%" }} />   {/* delete */}
          </colgroup>
          <thead>
            <tr className="bg-primary/5 text-[11px] font-bold uppercase tracking-widest text-primary/40 select-none">
              <th className="px-2 py-2.5"></th>
              <th className="px-3 py-2.5 text-left">Exercise</th>
              <th className="px-3 py-2.5 text-left">Question</th>
              <th className="px-3 py-2.5 text-right">Max pts</th>
              <th className="px-3 py-2.5 text-left">Criteria</th>
              <th className="px-2 py-2.5"></th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="text-center py-8 text-xs text-primary/30 italic">
                  No rows yet — click "Add row" to start
                </td>
              </tr>
            )}
            {rows.map((row, idx) => (
              <tr
                key={row.id}
                className="border-t border-primary/10 group hover:bg-secondary/5 transition-colors"
                ref={idx === rows.length - 1 ? (el) => { newRowRef.current = el as HTMLTableRowElement; } : undefined}
              >
                {/* Drag handle (visual only) */}
                <td className="px-2 text-center">
                  <GripVertical size={14} className="text-primary/20 group-hover:text-primary/40 transition-colors cursor-grab mx-auto" />
                </td>

                {/* Exercise */}
                <td className="px-1 py-0">
                  <EditableCell
                    value={row.exercise}
                    placeholder="Exercise"
                    onChange={v => update(row.id, "exercise", v)}
                  />
                </td>

                {/* Question */}
                <td className="px-1 py-0">
                  <EditableCell
                    value={row.question}
                    placeholder="Question"
                    onChange={v => update(row.id, "question", v)}
                  />
                </td>

                {/* Max pts */}
                <td className="px-1 py-0">
                  <EditableCell
                    value={row.pts}
                    placeholder="0"
                    onChange={v => update(row.id, "pts", v)}
                    align="right"
                    numericOnly
                  />
                </td>

                {/* Criteria */}
                <td className="px-1 py-0">
                  <EditableCell
                    value={row.criteria}
                    placeholder="Grading criteria…"
                    onChange={v => update(row.id, "criteria", v)}
                    multiline
                  />
                </td>

                {/* Delete */}
                <td className="px-2 text-center">
                  <button
                    onClick={() => deleteRow(row.id)}
                    className="opacity-0 group-hover:opacity-100 p-1 rounded-lg text-primary/30 hover:text-red-500 hover:bg-red-50 transition-all"
                    aria-label="Delete row"
                  >
                    <X size={13} />
                  </button>
                </td>
              </tr>
            ))}

            {/* Total row */}
            {rows.length > 0 && (
              <tr className="border-t border-primary/20 bg-primary/5">
                <td colSpan={3} className="px-3 py-2 text-xs font-bold text-primary/40 uppercase tracking-widest">
                  Total
                </td>
                <td className="px-3 py-2 text-right text-sm font-bold text-primary">
                  {total % 1 === 0 ? total : total.toFixed(1)}
                </td>
                <td colSpan={2} />
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}


/* ─── Editable Cell ─── */
interface EditableCellProps {
  value: string;
  placeholder?: string;
  onChange: (v: string) => void;
  align?: "left" | "right";
  numericOnly?: boolean;
  multiline?: boolean;
}

function EditableCell({ value, placeholder, onChange, align = "left", numericOnly, multiline }: EditableCellProps) {
  const ref = useRef<HTMLDivElement>(null);
  const skipSync = useRef(false);

  // Sync external value changes into DOM without resetting cursor
  useEffect(() => {
    if (!ref.current || skipSync.current) return;
    if (ref.current.innerText !== value) {
      ref.current.innerText = value;
    }
  }, [value]);

  return (
    <div
      ref={ref}
      contentEditable
      suppressContentEditableWarning
      data-placeholder={placeholder}
      onInput={() => {
        skipSync.current = true;
        onChange(ref.current?.innerText.trim() ?? "");
        setTimeout(() => { skipSync.current = false; }, 0);
      }}
      onKeyDown={e => {
        if (numericOnly && !/[\d.\b]/.test(e.key) && !["ArrowLeft","ArrowRight","Tab","Delete","Backspace"].includes(e.key)) {
          e.preventDefault();
        }
        if (!multiline && e.key === "Enter") {
          e.preventDefault();
          // Move focus to next row's first editable cell
          const cells = document.querySelectorAll<HTMLElement>("[contenteditable]");
          const idx = Array.from(cells).indexOf(e.currentTarget as HTMLElement);
          cells[idx + 1]?.focus();
        }
      }}
      className={`
        min-h-[40px] px-3 py-2.5 text-sm text-primary outline-none leading-relaxed
        focus:bg-indigo-50 focus:ring-[1.5px] focus:ring-indigo-300 focus:ring-inset focus:rounded-sm
        empty:before:content-[attr(data-placeholder)] empty:before:text-primary/25 empty:before:pointer-events-none
        ${align === "right" ? "text-right tabular-nums" : ""}
        ${multiline ? "whitespace-pre-wrap" : "whitespace-nowrap overflow-hidden"}
      `}
    />
  );
}