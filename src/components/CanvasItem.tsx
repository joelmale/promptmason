import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Fragment } from "../services/db";
import { X, GripVertical, Pencil } from "lucide-react";
import { useMemo } from "react";

export interface AssembledItem {
  canvasId: string;
  fragment: Fragment;
  section: "system" | "stack" | "skills" | "constraints";
}

export interface FragmentVariable {
  name: string;
  raw: string;
  options?: string[];
}

export function parseVariables(content: string): FragmentVariable[] {
  const regex = /\{\{([a-zA-Z0-9_-]+)(?:\|([^}]+))?\}\}/g;
  const variables: FragmentVariable[] = [];
  while (true) {
    const match = regex.exec(content);
    if (match === null) break;
    
    if (variables.some((v) => v.raw === match[0])) continue;
    const name = match[1];
    const optionsStr = match[2];
    variables.push({
      name,
      raw: match[0],
      options: optionsStr ? optionsStr.split("|").map((o) => o.trim()) : undefined
    });
  }
  return variables;
}

interface CanvasItemProps {
  item: AssembledItem;
  index: number;
  onRemove: (canvasId: string) => void;
  variableValues: Record<string, string>;
  onVariableChange: (canvasId: string, name: string, value: string) => void;
  onEdit?: (fragment: Fragment) => void;
}

export function CanvasItem({
  item,
  index,
  onRemove,
  variableValues,
  onVariableChange,
  onEdit
}: CanvasItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({
    id: `canvas_${item.canvasId}`
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition
  };

  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case "system":
        return "bg-indigo-500/20 text-indigo-300 border-indigo-500/30";
      case "context":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";
      case "formatting":
        return "bg-amber-500/20 text-amber-300 border-amber-500/30";
      default:
        return "bg-slate-500/20 text-slate-300 border-slate-500/30";
    }
  };

  const variables = useMemo(() => {
    return parseVariables(item.fragment.content);
  }, [item.fragment.content]);

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`group flex items-start gap-3 p-3.5 bg-slate-900/40 border border-slate-800 rounded-xl backdrop-blur-sm transition-all select-none hover:border-slate-700/60 ${
        isDragging
          ? "opacity-50 border-indigo-500/50 bg-slate-950/80 shadow-indigo-500/5 shadow-2xl scale-[1.01] z-50"
          : ""
      }`}
    >
      {/* Drag Handle */}
      <div
        {...listeners}
        {...attributes}
        className="p-1 text-slate-500 hover:text-slate-300 cursor-grab active:cursor-grabbing rounded hover:bg-slate-800/80 transition-colors self-center"
      >
        <GripVertical className="w-4 h-4" />
      </div>

      {/* Index Badge */}
      <div className="flex items-center justify-center w-6 h-6 text-xs font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 rounded-lg self-center shrink-0">
        {index + 1}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1.5 flex-wrap">
          <span className="font-semibold text-slate-100 text-sm truncate">
            {item.fragment.title}
          </span>
          <span
            className={`px-1.5 py-0.5 text-[9px] font-medium border rounded-md uppercase tracking-wider ${getCategoryColor(
              item.fragment.category
            )}`}
          >
            {item.fragment.category}
          </span>
        </div>
        <p className="text-xs text-slate-300 leading-relaxed font-sans line-clamp-3 bg-slate-955/30 p-2 rounded-lg border border-slate-800/50 font-light select-text cursor-text">
          {item.fragment.content}
        </p>

        {/* Dynamic Variables Form */}
        {variables.length > 0 && (
          <div className="mt-3 p-2.5 bg-slate-950/40 rounded-lg border border-slate-800/60 flex flex-col gap-2 shrink-0">
            <div className="text-[9px] font-bold text-slate-500 uppercase tracking-wider">
              Template Placeholders
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {variables.map((v) => {
                const val = variableValues[v.name] ?? "";
                return (
                  <div key={v.name} className="flex flex-col gap-0.5">
                    <label className="text-[9px] font-medium text-slate-400 capitalize">
                      {v.name.replace(/_/g, " ")}
                    </label>
                    {v.options ? (
                      <select
                        value={val}
                        onChange={(e) => onVariableChange(item.canvasId, v.name, e.target.value)}
                        className="px-2 py-0.5 text-xs bg-slate-900 border border-slate-850 rounded text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors cursor-pointer"
                      >
                        <option value="">Choose...</option>
                        {v.options.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    ) : (
                      <input
                        type="text"
                        placeholder={`e.g. ${v.name}`}
                        value={val}
                        onChange={(e) => onVariableChange(item.canvasId, v.name, e.target.value)}
                        className="px-2 py-0.5 text-xs bg-slate-900 border border-slate-850 rounded text-slate-200 focus:outline-none focus:border-indigo-500 transition-colors"
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-1.5 shrink-0 self-start">
        {/* Remove Button */}
        <button
          onClick={() => onRemove(item.canvasId)}
          className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
          title="Remove block"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Edit Button */}
        {onEdit && (
          <button
            onClick={() => onEdit(item.fragment)}
            className="p-1 text-slate-500 hover:text-indigo-450 hover:bg-indigo-550/10 rounded-lg transition-colors cursor-pointer"
            title="Edit block content"
          >
            <Pencil className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
