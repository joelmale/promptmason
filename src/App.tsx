import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";
import {
  DndContext,
  DragEndEvent,
  useDroppable,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
  DragOverlay,
  DragStartEvent,
  pointerWithin
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy
} from "@dnd-kit/sortable";
import {
  initDatabase,
  getFragments,
  addFragment,
  deleteFragment,
  Fragment
} from "./services/db";
import { runCritic, CriticResult } from "./services/critic";
import { LibraryItem } from "./components/LibraryItem";
import { CanvasItem, AssembledItem } from "./components/CanvasItem";
import {
  Sparkles,
  Plus,
  Search,
  Terminal,
  Play,
  Clipboard,
  Check,
  RefreshCw,
  X,
  Cpu,
  Trash2,
  AlertCircle
} from "lucide-react";

interface CanvasDropzoneProps {
  assembledItems: AssembledItem[];
  onRemoveItem: (canvasId: string) => void;
}

function CanvasDropzone({ assembledItems, onRemoveItem }: CanvasDropzoneProps) {
  const { setNodeRef, isOver } = useDroppable({
    id: "canvas-dropzone"
  });

  return (
    <div
      ref={setNodeRef}
      className={`flex-1 overflow-y-auto p-6 flex flex-col gap-3.5 min-h-[300px] custom-scrollbar transition-all ${
        isOver ? "bg-indigo-950/10 border-2 border-indigo-500/20" : ""
      }`}
      id="canvas-dropzone"
    >
      {assembledItems.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center max-w-sm mx-auto select-none pointer-events-none">
          <div className="w-12 h-12 bg-slate-900/40 rounded-2xl border border-slate-800 flex items-center justify-center mb-4 text-slate-500">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <h3 className="font-semibold text-slate-300 text-sm">
            Canvas is empty
          </h3>
          <p className="text-xs text-slate-500 font-light mt-1.5 leading-relaxed">
            Drag and drop prompt blocks from the Library sidebar into this
            workspace. Drag them vertically to rearrange.
          </p>
        </div>
      ) : (
        <SortableContext
          items={assembledItems.map((item) => `canvas_${item.canvasId}`)}
          strategy={verticalListSortingStrategy}
        >
          <div className="flex flex-col gap-3">
            {assembledItems.map((item, index) => (
              <CanvasItem
                key={item.canvasId}
                item={item}
                index={index}
                onRemove={onRemoveItem}
              />
            ))}
          </div>
        </SortableContext>
      )}
    </div>
  );
}

export default function App() {
  // Database States
  const [fragments, setFragments] = useState<Fragment[]>([]);
  const [isDbLoading, setIsDbLoading] = useState<boolean>(true);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [dbError, setDbError] = useState<string | null>(null);

  // App Layout States
  const [assembledItems, setAssembledItems] = useState<AssembledItem[]>([]);
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Critic Run States
  const [criticOutput, setCriticOutput] = useState<string>("");
  const [isCriticRunning, setIsCriticRunning] = useState<boolean>(false);
  const [criticStatus, setCriticStatus] = useState<CriticResult | null>(null);
  const [isCopied, setIsCopied] = useState<boolean>(false);

  // New Fragment Modal States
  const [isAddModalOpen, setIsAddModalOpen] = useState<boolean>(false);
  const [newTitle, setNewTitle] = useState<string>("");
  const [newCategory, setNewCategory] = useState<string>("Custom");
  const [newContent, setNewContent] = useState<string>("");
  const [newTags, setNewTags] = useState<string>("");
  const [formError, setFormError] = useState<string | null>(null);

  // Sensors for dragging - configures drag thresholds
  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 5 // 5px drag threshold for mouse
      }
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 250,
        tolerance: 5 // 250ms press delay for touch
      }
    })
  );

  // Initialize DB and load library
  useEffect(() => {
    initDatabase()
      .then(() => loadLibrary())
      .catch((err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        setDbError(`Failed to load database: ${msg}`);
        setIsDbLoading(false);
      });
  }, []);

  const loadLibrary = async () => {
    try {
      const data = await getFragments();
      setFragments(data);
      setIsDbLoading(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setDbError(`Querying fragments failed: ${msg}`);
      setIsDbLoading(false);
    }
  };

  // CRUD handlers
  const handleCreateFragment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!newTitle.trim() || !newCategory.trim() || !newContent.trim()) {
      setFormError("Title, Category, and Content are required fields.");
      return;
    }

    const tagsArray = newTags
      .split(",")
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    try {
      await addFragment({
        title: newTitle.trim(),
        category: newCategory.trim(),
        content: newContent.trim(),
        tags: tagsArray
      });

      // Reset
      setNewTitle("");
      setNewCategory("Custom");
      setNewContent("");
      setNewTags("");
      setIsAddModalOpen(false);

      // Reload
      await loadLibrary();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setFormError(`Failed to save fragment: ${msg}`);
    }
  };

  const handleDeleteFragment = async (id: string) => {
    if (confirm("Are you sure you want to delete this fragment permanently?")) {
      try {
        await deleteFragment(id);
        // Remove from canvas if it exists there
        setAssembledItems((prev) =>
          prev.filter((item) => item.fragment.id !== id)
        );
        await loadLibrary();
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err);
        alert(`Failed to delete fragment: ${msg}`);
      }
    }
  };

  const handleRemoveCanvasItem = (canvasId: string) => {
    setAssembledItems((prev) => prev.filter((item) => item.canvasId !== canvasId));
  };

  const handleClearCanvas = () => {
    setAssembledItems([]);
  };

  // Compile
  const compiledPrompt = assembledItems
    .map((item) => item.fragment.content)
    .join("\n\n");

  // Run critic wrapper
  const handleRunCritic = async () => {
    if (!compiledPrompt.trim()) return;

    setIsCriticRunning(true);
    setCriticOutput("");
    setCriticStatus(null);

    try {
      const result = await runCritic(compiledPrompt);
      setCriticStatus(result);
      setCriticOutput(result.stdout || result.stderr || "No output returned.");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setCriticOutput(`Critical execution error: ${msg}`);
    } finally {
      setIsCriticRunning(false);
    }
  };

  // Copy to clipboard
  const handleCopy = async () => {
    if (!compiledPrompt.trim()) return;
    try {
      await navigator.clipboard.writeText(compiledPrompt);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000);
    } catch (err) {
      console.error("Clipboard copy failed:", err);
    }
  };

  // Drag Drop Start Handler
  const handleDragStart = (event: DragStartEvent) => {
    const activeIdVal = event.active.id.toString();
    invoke("log_message", { msg: `Drag started: ${activeIdVal}` }).catch(console.error);
    
    // Log dropzone element status and dimensions
    const dropzoneEl = document.getElementById("canvas-dropzone");
    if (dropzoneEl) {
      const rect = dropzoneEl.getBoundingClientRect();
      invoke("log_message", { 
        msg: `Dropzone bounds: x=${rect.x}, y=${rect.y}, w=${rect.width}, h=${rect.height}, clientHeight=${dropzoneEl.clientHeight}` 
      }).catch(console.error);
    } else {
      invoke("log_message", { msg: "Dropzone element NOT found in DOM!" }).catch(console.error);
    }
    
    setActiveId(activeIdVal);
  };

  // Drag Drop End Handler
  const handleDragEnd = (event: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = event;
    const activeIdVal = active.id.toString();
    const overId = over ? over.id.toString() : "null";

    invoke("log_message", { 
      msg: `Drag ended: active=${activeIdVal}, over=${overId}, deltaX=${event.delta.x}, deltaY=${event.delta.y}` 
    }).catch(console.error);

    if (!over) return;

    // 1. Dragging from library to canvas
    if (activeIdVal.startsWith("library_")) {
      const fragmentId = activeIdVal.replace("library_", "");
      const fragment = fragments.find((f) => f.id === fragmentId);

      invoke("log_message", { msg: `Library drop evaluation: fragmentId=${fragmentId}, found=${!!fragment}, targetOverId=${overId}` }).catch(console.error);

      if (fragment) {
        if (overId === "canvas-dropzone" || overId.startsWith("canvas_")) {
          const newItem: AssembledItem = {
            canvasId: crypto.randomUUID(),
            fragment
          };

          // If dropped over a specific canvas item, insert it before that item
          if (overId.startsWith("canvas_")) {
            const targetCanvasId = overId.replace("canvas_", "");
            const targetIndex = assembledItems.findIndex(
              (item) => item.canvasId === targetCanvasId
            );
            if (targetIndex !== -1) {
              const updated = [...assembledItems];
              updated.splice(targetIndex, 0, newItem);
              setAssembledItems(updated);
              return;
            }
          }

          // Otherwise, append to the end of the canvas
          setAssembledItems((prev) => [...prev, newItem]);
        }
      }
    }

    // 2. Dragging/Reordering within the canvas
    if (activeIdVal.startsWith("canvas_") && overId.startsWith("canvas_")) {
      const activeCanvasId = activeIdVal.replace("canvas_", "");
      const overCanvasId = overId.replace("canvas_", "");

      const oldIndex = assembledItems.findIndex(
        (item) => item.canvasId === activeCanvasId
      );
      const newIndex = assembledItems.findIndex(
        (item) => item.canvasId === overCanvasId
      );

      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        const updated = [...assembledItems];
        const [moved] = updated.splice(oldIndex, 1);
        updated.splice(newIndex, 0, moved);
        setAssembledItems(updated);
      }
    }
  };

  // Filter & Search library items
  const filteredFragments = fragments.filter((f) => {
    const matchesSearch =
      f.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory =
      selectedCategory === "All" || f.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  // Extract categories dynamically
  const categories = [
    "All",
    ...Array.from(new Set(fragments.map((f) => f.category)))
  ];

  // Droppable hook removed from parent App component because it must reside inside the children of DndContext.

  if (isDbLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-screen bg-[#0b0f19] text-slate-200 gap-4">
        <RefreshCw className="w-8 h-8 text-indigo-500 animate-spin" />
        <p className="text-sm font-medium tracking-wide">Initializing database connection...</p>
      </div>
    );
  }

  if (dbError) {
    return (
      <div className="flex flex-col items-center justify-center h-screen w-screen bg-[#0b0f19] text-rose-300 gap-4 p-6 text-center">
        <AlertCircle className="w-12 h-12 text-rose-500" />
        <h2 className="text-xl font-bold text-slate-100">Database Initialization Failed</h2>
        <p className="max-w-md text-sm text-slate-400">{dbError}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-slate-100 rounded-lg text-sm transition-all"
        >
          Retry Connection
        </button>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={() => {
        invoke("log_message", { msg: "Drag cancelled" }).catch(console.error);
        setActiveId(null);
      }}
    >
      <div className="flex h-screen w-screen bg-[#0b0f19] text-slate-200 overflow-hidden font-sans select-none antialiased">
        {/* SIDEBAR: Fragment Library */}
        <aside className="w-80 shrink-0 border-r border-slate-800/80 bg-[#0c1020]/95 flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b border-slate-800/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="bg-indigo-600/20 text-indigo-400 p-2 rounded-xl border border-indigo-500/20 shadow-inner">
                <Cpu className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <h1 className="font-bold text-slate-100 tracking-tight leading-none text-base">
                  PromptMason
                </h1>
                <span className="text-[10px] text-slate-400 font-light font-mono">
                  v0.1.0 // local DB
                </span>
              </div>
            </div>
            <button
              onClick={() => setIsAddModalOpen(true)}
              className="p-2 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white rounded-xl transition-all cursor-pointer shadow-lg shadow-indigo-500/10"
              title="Add prompt fragment"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Search bar */}
          <div className="p-3.5 border-b border-slate-800/50">
            <div className="relative flex items-center">
              <Search className="absolute left-3 w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search prompt library..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2 text-xs bg-slate-900/60 border border-slate-800 rounded-lg text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all font-sans"
              />
            </div>
          </div>

          {/* Category Filters */}
          <div className="px-3.5 py-2.5 flex flex-wrap gap-1.5 border-b border-slate-800/40 select-none shrink-0">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-2.5 py-1 text-[10px] font-medium rounded-lg border uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-indigo-600/20 border-indigo-500 text-indigo-300"
                    : "bg-slate-900/20 border-slate-800/60 text-slate-400 hover:border-slate-700 hover:text-slate-200"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Scrollable Library List */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3 min-h-0 custom-scrollbar">
            <div className="text-[10px] font-bold text-slate-500 uppercase tracking-widest px-1">
              Library Fragments ({filteredFragments.length})
            </div>
            {filteredFragments.length === 0 ? (
              <div className="flex flex-col items-center justify-center p-6 text-center border border-dashed border-slate-800 rounded-xl bg-slate-900/10">
                <p className="text-xs text-slate-500 font-light">
                  No fragments found
                </p>
              </div>
            ) : (
              filteredFragments.map((f) => (
                <LibraryItem
                  key={f.id}
                  fragment={f}
                  onDelete={handleDeleteFragment}
                />
              ))
            )}
          </div>
        </aside>

        {/* MAIN AREA: Assembly Canvas */}
        <main className="flex-1 bg-[#090d16] flex flex-col h-full overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-800/60 flex items-center justify-between shrink-0 bg-[#0b0f19]/80 backdrop-blur-md">
            <div>
              <h2 className="text-base font-semibold text-slate-100 flex items-center gap-2">
                Assembly Canvas
              </h2>
              <p className="text-xs text-slate-400 font-light">
                Drop and stack blocks to generate a combined AI prompt template.
              </p>
            </div>
            {assembledItems.length > 0 && (
              <button
                onClick={handleClearCanvas}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 rounded-lg border border-slate-800 hover:border-rose-500/20 transition-all cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Clear Canvas
              </button>
            )}
          </div>

          {/* Dropzone Container */}
          <CanvasDropzone
            assembledItems={assembledItems}
            onRemoveItem={handleRemoveCanvasItem}
          />
        </main>

        {/* RIGHT SIDEBAR: Output & Critic Panel */}
        <section className="w-96 shrink-0 border-l border-slate-800/80 bg-[#0c1020]/95 flex flex-col h-full">
          {/* Header */}
          <div className="p-4 border-b border-slate-800/60 flex items-center justify-between bg-[#0b0f19]/80 backdrop-blur-md">
            <div>
              <h2 className="text-sm font-semibold text-slate-100">
                Compiled Output
              </h2>
              <span className="text-[10px] text-indigo-400 font-mono">
                {assembledItems.length} blocks stacked
              </span>
            </div>
            {assembledItems.length > 0 && (
              <button
                onClick={handleCopy}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs text-slate-300 bg-slate-800/60 hover:bg-slate-700/60 border border-slate-700/40 rounded-lg transition-all cursor-pointer"
              >
                {isCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                    <span className="text-[11px] text-emerald-400 font-medium">
                      Copied!
                    </span>
                  </>
                ) : (
                  <>
                    <Clipboard className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-[11px]">Copy Prompt</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Combined Output View */}
          <div className="flex-1 p-4 flex flex-col min-h-0 border-b border-slate-800/50">
            <textarea
              readOnly
              value={compiledPrompt}
              placeholder="Assembled prompt output markdown will render here..."
              className="flex-1 w-full p-3.5 text-xs bg-slate-950/40 border border-slate-800/80 rounded-xl text-slate-300 placeholder-slate-600 focus:outline-none resize-none font-mono leading-relaxed custom-scrollbar"
            />
          </div>

          {/* SYSTEM CRITIC DASHBOARD */}
          <div className="p-4 bg-[#0a0d1a] flex flex-col h-[380px] shrink-0">
            <div className="flex items-center justify-between mb-3 shrink-0">
              <h3 className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Terminal className="w-4 h-4 text-indigo-400" />
                Prompt Critic Console
              </h3>
              <button
                onClick={handleRunCritic}
                disabled={assembledItems.length === 0 || isCriticRunning}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all shadow-md ${
                  assembledItems.length === 0
                    ? "bg-slate-800/45 text-slate-500 border border-slate-800 cursor-not-allowed"
                    : isCriticRunning
                    ? "bg-indigo-600/30 text-indigo-400 border border-indigo-500/30 cursor-wait"
                    : "bg-indigo-600 hover:bg-indigo-500 text-slate-100 cursor-pointer shadow-indigo-500/5 active:scale-95"
                }`}
              >
                {isCriticRunning ? (
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Play className="w-3.5 h-3.5 fill-current" />
                )}
                {isCriticRunning ? "Analyzing..." : "Run Critic"}
              </button>
            </div>

            {/* Terminal View */}
            <div className="flex-1 bg-slate-950 border border-slate-900 rounded-xl p-3 flex flex-col min-h-0">
              {/* Output status bar */}
              <div className="flex items-center justify-between text-[9px] font-mono text-slate-500 border-b border-slate-900 pb-2 mb-2 shrink-0">
                <span>TERMINAL STDOUT</span>
                {criticStatus && (
                  <span
                    className={`px-1.5 py-0.5 rounded ${
                      criticStatus.isMock
                        ? "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                        : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    }`}
                  >
                    {criticStatus.isMock ? "Mock Fallback" : "Direct CLI"}
                  </span>
                )}
              </div>
              <textarea
                readOnly
                value={criticOutput}
                placeholder="Click 'Run Critic' to evaluate the prompt design quality..."
                className="flex-1 w-full text-[11px] bg-transparent text-slate-300 placeholder-slate-600 focus:outline-none resize-none font-mono leading-normal custom-scrollbar"
              />
            </div>
          </div>
        </section>

        {/* MODAL OVERLAY: Add New Fragment */}
        {isAddModalOpen && (
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
            <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-md p-5 shadow-2xl flex flex-col gap-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <h3 className="font-semibold text-slate-100 text-base">
                  Add Prompt Fragment
                </h3>
                <button
                  onClick={() => {
                    setIsAddModalOpen(false);
                    setFormError(null);
                  }}
                  className="p-1 text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {formError && (
                <div className="p-2.5 text-xs text-rose-400 bg-rose-950/20 border border-rose-500/20 rounded-lg font-light flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
                  {formError}
                </div>
              )}

              <form onSubmit={handleCreateFragment} className="flex flex-col gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Fragment Title
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. JSON Formatter, Persona definition..."
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-955 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Category
                    </label>
                    <select
                      value={newCategory}
                      onChange={(e) => setNewCategory(e.target.value)}
                      className="w-full px-2 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 transition-all"
                    >
                      <option value="System">System</option>
                      <option value="Context">Context</option>
                      <option value="Formatting">Formatting</option>
                      <option value="Custom">Custom</option>
                    </select>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                      Tags (Comma-separated)
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. json, api, enforce"
                      value={newTags}
                      onChange={(e) => setNewTags(e.target.value)}
                      className="w-full px-3 py-2 text-xs bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                    Content (Prompt Text)
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Enter prompt content here..."
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    className="w-full px-3 py-2 text-xs bg-slate-955 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/30 transition-all resize-none font-sans"
                  />
                </div>

                <div className="flex justify-end gap-2.5 pt-2 border-t border-slate-800/80">
                  <button
                    type="button"
                    onClick={() => {
                      setIsAddModalOpen(false);
                      setFormError(null);
                    }}
                    className="px-4 py-2 text-xs text-slate-400 hover:text-slate-200 hover:bg-slate-800 rounded-lg border border-slate-800 hover:border-slate-700 transition-all cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 text-xs bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-slate-100 rounded-lg font-medium transition-all shadow-md shadow-indigo-500/5 cursor-pointer"
                  >
                    Create Block
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Drag Overlay */}
        <DragOverlay dropAnimation={null}>
          {activeId && activeId.startsWith("library_") ? (() => {
            const activeFragment = fragments.find((f) => `library_${f.id}` === activeId);
            if (!activeFragment) return null;
            return (
              <div className="flex flex-col gap-2 p-3 bg-slate-800 border-2 border-indigo-500 rounded-xl shadow-2xl shadow-indigo-500/20 w-72 rotate-1 opacity-95 pointer-events-none select-none">
                <div className="font-semibold text-slate-100 text-xs truncate">
                  {activeFragment.title}
                </div>
                <p className="text-[10px] text-slate-400 line-clamp-2">
                  {activeFragment.content}
                </p>
              </div>
            );
          })() : activeId && activeId.startsWith("canvas_") ? (() => {
            const activeCanvasItem = assembledItems.find((item) => `canvas_${item.canvasId}` === activeId);
            if (!activeCanvasItem) return null;
            return (
              <div className="flex items-start gap-3 p-3.5 bg-slate-900 border-2 border-indigo-500 rounded-xl shadow-2xl shadow-indigo-500/20 w-80 rotate-1 opacity-95 pointer-events-none select-none">
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-100 text-xs truncate">
                    {activeCanvasItem.fragment.title}
                  </div>
                  <p className="text-[10px] text-slate-300 line-clamp-2 mt-1">
                    {activeCanvasItem.fragment.content}
                  </p>
                </div>
              </div>
            );
          })() : null}
        </DragOverlay>
      </div>
    </DndContext>
  );
}
