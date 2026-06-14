import { useDraggable } from "@dnd-kit/core";
import { Fragment } from "../services/db";
import { Trash2, GripVertical, Pencil } from "lucide-react";

interface LibraryItemProps {
  fragment: Fragment;
  onDelete: (id: string) => void;
  onEdit: (fragment: Fragment) => void;
}

export function LibraryItem({ fragment, onDelete, onEdit }: LibraryItemProps) {
  const { attributes, listeners, setNodeRef, isDragging } =
    useDraggable({
      id: `library_${fragment.id}`,
      data: {
        type: "library",
        fragment
      }
    });

  // Category badge colors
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
      className={`group relative flex flex-col gap-2 p-3 bg-slate-800/40 border border-slate-700/50 rounded-xl backdrop-blur-sm transition-all select-none hover:border-slate-600/70 hover:bg-slate-800/60 ${
        isDragging ? "opacity-50 border-indigo-500 bg-slate-900/80 shadow-indigo-500/10 shadow-lg" : ""
      }`}
    >
      {fragment.image_url && (
        <div className="w-full h-24 overflow-hidden rounded-lg border border-slate-750/30 relative shrink-0 bg-slate-900/40 flex items-center justify-center">
          <img
            src={fragment.image_url}
            alt={fragment.title}
            className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            draggable={false}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/20 to-transparent pointer-events-none" />
        </div>
      )}

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-1.5 min-w-0">
          {/* Drag Handle */}
          <div
            {...listeners}
            {...attributes}
            className="p-1 text-slate-500 cursor-grab rounded hover:bg-slate-700/50 hover:text-slate-300 active:cursor-grabbing transition-colors"
            title="Drag to canvas"
          >
            <GripVertical className="w-4 h-4" />
          </div>
          <span className="font-semibold text-slate-200 text-sm truncate">
            {fragment.title}
          </span>
        </div>

        <div className="flex items-center gap-0.5">
          {/* Edit button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(fragment);
            }}
            className="p-1 text-slate-500 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors cursor-pointer"
            title="Edit Fragment"
          >
            <Pencil className="w-3.5 h-3.5" />
          </button>

          {/* Delete button */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDelete(fragment.id);
            }}
            className="p-1 text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
            title="Delete from Library"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <p className="text-xs text-slate-400 line-clamp-2 px-1 select-text cursor-text">
        {fragment.content}
      </p>

      <div className="flex flex-wrap items-center gap-1.5 pt-1 px-1">
        <span
          className={`px-1.5 py-0.5 text-[10px] font-medium border rounded-md uppercase tracking-wider ${getCategoryColor(
            fragment.category
          )}`}
        >
          {fragment.category}
        </span>

        {fragment.tags.map((tag) => (
          <span
            key={tag}
            className="px-1.5 py-0.5 text-[10px] text-slate-400 bg-slate-800/80 rounded border border-slate-700/30 font-light"
          >
            #{tag}
          </span>
        ))}
      </div>
    </div>
  );
}
