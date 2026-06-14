import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Fragment } from "../services/db";
import { X, GripVertical } from "lucide-react";

export interface AssembledItem {
  canvasId: string;
  fragment: Fragment;
  section: "system" | "stack" | "skills" | "constraints";
}

interface CanvasItemProps {
  item: AssembledItem;
  index: number;
  onRemove: (canvasId: string) => void;
}

export function CanvasItem({ item, index, onRemove }: CanvasItemProps) {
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
        <p className="text-xs text-slate-300 leading-relaxed font-sans line-clamp-3 bg-slate-950/30 p-2 rounded-lg border border-slate-800/50 font-light">
          {item.fragment.content}
        </p>
      </div>

      {/* Remove Button */}
      <button
        onClick={() => onRemove(item.canvasId)}
        className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer self-start"
        title="Remove block"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}
