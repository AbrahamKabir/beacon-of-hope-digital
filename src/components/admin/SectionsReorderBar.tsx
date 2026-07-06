/**
 * Drag-and-drop reorder + visibility toggle for home_sections.
 * Persists sort_order + visible on drop; homepage loader respects both.
 */
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  arrayMove,
  verticalListSortingStrategy,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

interface SectionRow {
  id: string;
  section_key: string;
  title: string | null;
  visible: boolean | null;
  sort_order: number | null;
  is_published: boolean;
}

export function SectionsReorderBar() {
  const qc = useQueryClient();
  const [rows, setRows] = useState<SectionRow[]>([]);
  const [saving, setSaving] = useState(false);

  const q = useQuery({
    queryKey: ["admin", "home-sections-order"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("home_sections")
        .select("id, section_key, title, visible, sort_order, is_published")
        .order("sort_order", { ascending: true, nullsFirst: false })
        .order("section_key", { ascending: true });
      if (error) throw error;
      return (data ?? []) as SectionRow[];
    },
  });

  useEffect(() => {
    if (q.data) setRows(q.data);
  }, [q.data]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const invalidate = () => {
    qc.invalidateQueries({ queryKey: ["admin", "home-sections-order"] });
    qc.invalidateQueries({ queryKey: ["home-content"] });
    qc.invalidateQueries({ queryKey: ["home-content-preview"] });
  };

  const persistOrder = async (next: SectionRow[]) => {
    setSaving(true);
    // Optimistic
    setRows(next);
    const updates = next.map((r, i) =>
      supabase.from("home_sections").update({ sort_order: i }).eq("id", r.id),
    );
    const results = await Promise.all(updates);
    setSaving(false);
    const firstErr = results.find((r) => r.error)?.error;
    if (firstErr) {
      toast.error(firstErr.message);
      q.refetch();
    } else {
      toast.success("Order saved");
      invalidate();
    }
  };

  const toggleVisible = async (id: string, next: boolean) => {
    // Optimistic
    setRows((prev) => prev.map((r) => (r.id === id ? { ...r, visible: next } : r)));
    const { error } = await supabase.from("home_sections").update({ visible: next }).eq("id", id);
    if (error) {
      toast.error(error.message);
      q.refetch();
    } else {
      toast.success(next ? "Section shown" : "Section hidden");
      invalidate();
    }
  };

  const onDragEnd = (e: DragEndEvent) => {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const oldIndex = rows.findIndex((r) => r.id === active.id);
    const newIndex = rows.findIndex((r) => r.id === over.id);
    if (oldIndex < 0 || newIndex < 0) return;
    const next = arrayMove(rows, oldIndex, newIndex);
    void persistOrder(next);
  };

  if (q.isLoading) {
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-dashed border-border/60 bg-alabaster/40 p-4 text-xs text-muted-foreground">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading section order…
      </div>
    );
  }

  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-border/60 bg-alabaster/40 p-4 text-xs text-muted-foreground">
        Save any section below to enable drag-reorder and visibility.
      </div>
    );
  }

  return (
    <section
      aria-label="Reorder and toggle homepage sections"
      className="overflow-hidden rounded-3xl border border-border/60 bg-canvas shadow-clay-sm"
    >
      <header className="flex items-center justify-between gap-3 border-b border-border/40 bg-alabaster/50 px-5 py-3">
        <div>
          <h2 className="font-editorial text-base">Section order & visibility</h2>
          <p className="text-[11px] text-muted-foreground">
            Drag to reorder. Toggle to show or hide on the homepage.
          </p>
        </div>
        {saving && (
          <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <Loader2 className="h-3 w-3 animate-spin" /> Saving order…
          </span>
        )}
      </header>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={rows.map((r) => r.id)} strategy={verticalListSortingStrategy}>
          <ul className="divide-y divide-border/40">
            {rows.map((r) => (
              <SortableRow key={r.id} row={r} onToggle={toggleVisible} />
            ))}
          </ul>
        </SortableContext>
      </DndContext>
    </section>
  );
}

function SortableRow({
  row,
  onToggle,
}: {
  row: SectionRow;
  onToggle: (id: string, next: boolean) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: row.id,
  });
  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.6 : 1,
  };
  const visible = row.visible !== false;
  return (
    <li
      ref={setNodeRef}
      style={style}
      className="flex items-center gap-3 px-5 py-3 text-sm"
    >
      <button
        type="button"
        aria-label={`Drag ${row.section_key}`}
        className="cursor-grab rounded-md p-1 text-muted-foreground hover:bg-alabaster hover:text-foreground active:cursor-grabbing"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="h-4 w-4" />
      </button>
      <div className="min-w-0 flex-1">
        <p className="truncate font-medium text-foreground">{row.title || row.section_key}</p>
        <p className="truncate text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
          {row.section_key}
        </p>
      </div>
      {!row.is_published && (
        <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-medium text-amber-700">
          Draft
        </span>
      )}
      <button
        type="button"
        onClick={() => onToggle(row.id, !visible)}
        aria-pressed={visible}
        aria-label={visible ? `Hide ${row.section_key}` : `Show ${row.section_key}`}
        className={
          "inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-medium transition " +
          (visible
            ? "border-primary/40 bg-primary/10 text-primary hover:bg-primary/15"
            : "border-border/60 bg-alabaster text-muted-foreground hover:bg-alabaster/80")
        }
      >
        {visible ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
        {visible ? "Visible" : "Hidden"}
      </button>
    </li>
  );
}
