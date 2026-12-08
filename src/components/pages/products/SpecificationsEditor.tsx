"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button, TextInput } from "@/components/ui";

interface SpecRow {
  id: string;
  key: string;
  value: string;
}

function parseJsonToRows(jsonText: string): SpecRow[] {
  try {
    const parsed = JSON.parse(jsonText || "{}") as unknown;
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return [];
    }
    return Object.entries(parsed as Record<string, unknown>).map(
      ([key, val], idx) => ({
        id: `spec-${idx}-${key}`,
        key,
        value:
          typeof val === "string"
            ? val
            : val === null || val === undefined
              ? ""
              : JSON.stringify(val),
      }),
    );
  } catch {
    return [];
  }
}

function serializeRowsToJson(rows: SpecRow[]): string {
  const obj: Record<string, unknown> = {};
  for (const row of rows) {
    const trimmedKey = row.key.trim();
    if (!trimmedKey) continue;
    const rawVal = row.value.trim();
    if (rawVal === "true") {
      obj[trimmedKey] = true;
    } else if (rawVal === "false") {
      obj[trimmedKey] = false;
    } else if (rawVal !== "" && !Number.isNaN(Number(rawVal))) {
      obj[trimmedKey] = Number(rawVal);
    } else if (
      (rawVal.startsWith("[") && rawVal.endsWith("]")) ||
      (rawVal.startsWith("{") && rawVal.endsWith("}"))
    ) {
      try {
        obj[trimmedKey] = JSON.parse(rawVal);
      } catch {
        obj[trimmedKey] = row.value;
      }
    } else {
      obj[trimmedKey] = row.value;
    }
  }
  return JSON.stringify(obj, null, 2);
}

export interface SpecificationsEditorProps {
  value: string;
  onChange: (nextJson: string) => void;
}

/**
 * Key-value specification editor that reads/writes the product's `specificationsJson` payload.
 */
export function SpecificationsEditor({
  value,
  onChange,
}: SpecificationsEditorProps) {
  const [rows, setRows] = useState<SpecRow[]>(() => parseJsonToRows(value));

  const updateRows = (nextRows: SpecRow[]) => {
    setRows(nextRows);
    onChange(serializeRowsToJson(nextRows));
  };

  const handleAddRow = () => {
    updateRows([
      ...rows,
      { id: `spec-${Date.now()}-${rows.length}`, key: "", value: "" },
    ]);
  };

  const handleRemoveRow = (id: string) => {
    updateRows(rows.filter((r) => r.id !== id));
  };

  const handleChangeRow = (
    id: string,
    field: "key" | "value",
    nextVal: string,
  ) => {
    updateRows(
      rows.map((r) => (r.id === id ? { ...r, [field]: nextVal } : r)),
    );
  };

  return (
    <div className="space-y-2.5">
      {rows.length === 0 ? (
        <p className="text-xs text-ink-muted py-1">
          No specifications added yet.
        </p>
      ) : (
        <div className="space-y-2">
          {rows.map((row) => (
            <div key={row.id} className="flex items-center gap-2">
              <TextInput
                type="text"
                placeholder="Key (e.g. brand)"
                aria-label="Specification key"
                value={row.key}
                onChange={(e) =>
                  handleChangeRow(row.id, "key", e.target.value)
                }
                className="flex-1"
              />
              <TextInput
                type="text"
                placeholder="Value (e.g. Apple)"
                aria-label="Specification value"
                value={row.value}
                onChange={(e) =>
                  handleChangeRow(row.id, "value", e.target.value)
                }
                className="flex-1"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => handleRemoveRow(row.id)}
                aria-label="Remove specification"
                className="text-danger-text shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      <Button
        type="button"
        variant="secondary"
        size="sm"
        onClick={handleAddRow}
        leftIcon={<Plus className="w-3.5 h-3.5" />}
      >
        Add Specification
      </Button>
    </div>
  );
}

