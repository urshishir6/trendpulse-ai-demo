"use client";

import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { AnimatePresence, motion } from "framer-motion";
import { CalendarDays, ChevronLeft, ChevronRight, GripVertical } from "lucide-react";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { GlowingButton } from "@/components/ui/GlowingButton";
import {
  pickCalendarPostsForDate,
  type CalendarPost,
  type PostStatus,
  useCalendarStore,
} from "@/store/calendar-store";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function padKey(y: number, m0: number, d: number) {
  const mm = String(m0 + 1).padStart(2, "0");
  const dd = String(d).padStart(2, "0");
  return `${y}-${mm}-${dd}`;
}

function buildMonthGrid(year: number, month0: number) {
  const first = new Date(year, month0, 1);
  const startPad = first.getDay();
  const daysInMonth = new Date(year, month0 + 1, 0).getDate();
  const cells: { key: string | null; day: number | null }[] = [];
  for (let i = 0; i < startPad; i += 1) cells.push({ key: null, day: null });
  for (let d = 1; d <= daysInMonth; d += 1) cells.push({ key: padKey(year, month0, d), day: d });
  while (cells.length % 7 !== 0) cells.push({ key: null, day: null });
  while (cells.length < 42) cells.push({ key: null, day: null });
  return cells;
}

function statusStyles(status: PostStatus) {
  if (status === "published") return "border-emerald-400/50 bg-emerald-500/10 text-emerald-800";
  if (status === "scheduled") return "border-[#2563eb]/45 bg-[#2563eb]/10 text-[#1d4ed8]";
  return "border-slate-300/60 bg-slate-500/10 text-slate-700";
}

function DraggableDraft({ id, copy }: { id: string; copy: string }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `draft-${id}`,
    data: { type: "draft", draftId: id },
  });
  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`flex cursor-grab items-start gap-2 rounded-xl border border-white/50 bg-white/65 px-3 py-2 text-left text-xs font-medium text-slate-800 shadow-sm backdrop-blur-md active:cursor-grabbing ${
        isDragging ? "opacity-40" : ""
      }`}
      {...listeners}
      {...attributes}
    >
      <GripVertical className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden />
      <span className="line-clamp-3">{copy}</span>
    </div>
  );
}

function DraggablePostChip({ post }: { post: CalendarPost }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: `post-${post.id}`,
    data: { type: "post", postId: post.id },
  });
  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      role="presentation"
      className={`mt-1 flex w-full cursor-grab items-start gap-1 rounded-lg border px-2 py-1 text-left text-[11px] font-semibold backdrop-blur-sm active:cursor-grabbing ${statusStyles(post.status)} ${
        isDragging ? "opacity-40" : ""
      }`}
      {...listeners}
      {...attributes}
      onClick={(e) => e.stopPropagation()}
    >
      <GripVertical className="mt-0.5 h-3 w-3 shrink-0 opacity-60" aria-hidden />
      <span className="line-clamp-2">{post.copy}</span>
    </div>
  );
}

function DroppableDay({
  dayKey,
  dayNum,
  padIndex,
  children,
}: {
  dayKey: string | null;
  dayNum: number | null;
  padIndex: number;
  children: (isOver: boolean) => ReactNode;
}) {
  const dropId = dayKey ? `day-${dayKey}` : `pad-${padIndex}`;
  const { setNodeRef, isOver } = useDroppable({ id: dropId, disabled: !dayKey });
  return (
    <div
      ref={setNodeRef}
      className="min-h-[112px] rounded-xl border border-white/35 bg-white/35 p-2 backdrop-blur-md"
    >
      {dayNum ? (
        <div className="mb-1 flex items-center justify-between">
          <span className="text-xs font-bold text-slate-700">{dayNum}</span>
          {dayKey && isOver ? (
            <span className="rounded-full bg-[#2563eb]/15 px-2 py-0.5 text-[10px] font-semibold text-[#2563eb]">
              Drop
            </span>
          ) : null}
        </div>
      ) : (
        <div className="h-4" />
      )}
      {children(Boolean(dayKey && isOver))}
    </div>
  );
}

export function CalendarPageClient() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const savedDrafts = useCalendarStore((s) => s.savedDrafts);
  const posts = useCalendarStore((s) => s.posts);
  const addPost = useCalendarStore((s) => s.addPost);
  const movePostToDate = useCalendarStore((s) => s.movePostToDate);
  const removeSavedDraft = useCalendarStore((s) => s.removeSavedDraft);
  const updatePost = useCalendarStore((s) => s.updatePost);
  const deletePost = useCalendarStore((s) => s.deletePost);

  const today = new Date();
  const [cursor, setCursor] = useState({ y: today.getFullYear(), m: today.getMonth() });
  const [activeDrag, setActiveDrag] = useState<{ label: string } | null>(null);
  const [modalDate, setModalDate] = useState<string | null>(null);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const grid = useMemo(() => buildMonthGrid(cursor.y, cursor.m), [cursor.y, cursor.m]);

  function handleDragStart(event: { active: { id: unknown } }) {
    const id = String(event.active.id);
    if (id.startsWith("draft-")) {
      const draftId = id.slice("draft-".length);
      const d = savedDrafts.find((x) => x.id === draftId);
      setActiveDrag({ label: d?.copy.slice(0, 80) ?? "Draft" });
    } else if (id.startsWith("post-")) {
      const postId = id.slice("post-".length);
      const p = posts.find((x) => x.id === postId);
      setActiveDrag({ label: p?.copy.slice(0, 80) ?? "Post" });
    }
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveDrag(null);
    const { active, over } = event;
    if (!over) return;
    const overId = String(over.id);
    if (!overId.startsWith("day-")) return;
    const date = overId.slice(4);
    const activeId = String(active.id);
    if (activeId.startsWith("draft-")) {
      const draftId = activeId.slice("draft-".length);
      const draft = savedDrafts.find((d) => d.id === draftId);
      if (!draft) return;
      addPost({ copy: draft.copy, date, status: "draft" });
      removeSavedDraft(draftId);
      setModalDate(date);
      return;
    }
    if (activeId.startsWith("post-")) {
      const postId = activeId.slice("post-".length);
      movePostToDate(postId, date);
      setModalDate(date);
    }
  }

  const modalPosts = modalDate ? pickCalendarPostsForDate(posts, modalDate) : [];

  if (!mounted) {
    return (
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[280px_1fr]">
        <GlassCard className="min-h-[320px] animate-pulse border-white/40 bg-white/45 p-5" />
        <GlassCard className="min-h-[520px] animate-pulse border-white/40 bg-white/45 p-5 md:p-7" />
      </div>
    );
  }

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
      <div className="mx-auto grid max-w-6xl gap-6 lg:grid-cols-[280px_1fr]">
        <GlassCard className="h-fit p-5 lg:sticky lg:top-28">
          <div className="mb-4 flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-[#2563eb]" />
            <h2 className="text-lg font-bold text-slate-900">Saved items</h2>
          </div>
          <p className="text-xs text-slate-500">
            Drag copies saved from the generator onto a date. Drops create drafts you can schedule.
          </p>
          <div className="mt-4 space-y-2">
            {savedDrafts.length === 0 ? (
              <p className="rounded-xl border border-dashed border-white/50 bg-white/35 px-3 py-6 text-center text-xs text-slate-500 backdrop-blur-sm">
                Nothing saved yet — generate copy and tap “Save to calendar”.
              </p>
            ) : (
              savedDrafts.map((d) => <DraggableDraft key={d.id} id={d.id} copy={d.copy} />)
            )}
          </div>

          <div className="mt-6 space-y-2 text-[11px] text-slate-500">
            <p className="font-semibold text-slate-700">Status legend</p>
            <div className="flex flex-wrap gap-2">
              <span className={`rounded-full border px-2 py-0.5 font-semibold ${statusStyles("draft")}`}>
                Draft
              </span>
              <span className={`rounded-full border px-2 py-0.5 font-semibold ${statusStyles("scheduled")}`}>
                Scheduled
              </span>
              <span className={`rounded-full border px-2 py-0.5 font-semibold ${statusStyles("published")}`}>
                Published
              </span>
            </div>
          </div>
        </GlassCard>

        <GlassCard className="p-5 md:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Content calendar</h1>
              <p className="text-sm text-slate-600">Monthly grid · drag posts between days.</p>
            </div>
            <div className="flex items-center gap-2 rounded-xl border border-white/45 bg-white/45 p-1 backdrop-blur-md">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                className="rounded-lg p-2 text-slate-600 hover:bg-white/70"
                aria-label="Previous month"
                onClick={() =>
                  setCursor((c) => {
                    const nm = c.m - 1;
                    return nm < 0 ? { y: c.y - 1, m: 11 } : { y: c.y, m: nm };
                  })
                }
              >
                <ChevronLeft className="h-5 w-5" />
              </motion.button>
              <span className="min-w-[140px] text-center text-sm font-bold text-slate-900">
                {new Date(cursor.y, cursor.m, 1).toLocaleString(undefined, {
                  month: "long",
                  year: "numeric",
                })}
              </span>
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                className="rounded-lg p-2 text-slate-600 hover:bg-white/70"
                aria-label="Next month"
                onClick={() =>
                  setCursor((c) => {
                    const nm = c.m + 1;
                    return nm > 11 ? { y: c.y + 1, m: 0 } : { y: c.y, m: nm };
                  })
                }
              >
                <ChevronRight className="h-5 w-5" />
              </motion.button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-2 text-center text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            {weekdays.map((w) => (
              <div key={w} className="py-2">
                {w}
              </div>
            ))}
          </div>

          <div className="mt-1 grid grid-cols-7 gap-2">
            {grid.map((cell, idx) => (
              <DroppableDay key={idx} padIndex={idx} dayKey={cell.key} dayNum={cell.day}>
                {(isActiveOver) => (
                  <div
                    role={cell.key ? "button" : undefined}
                    tabIndex={cell.key ? 0 : undefined}
                    className={`min-h-[76px] w-full rounded-lg text-left outline-none transition-colors ${
                      cell.key ? "hover:bg-white/45 focus-visible:ring-2 focus-visible:ring-[#2563eb]/40" : ""
                    } ${cell.key && isActiveOver ? "bg-[#2563eb]/10" : ""}`}
                    onClick={() => cell.key && setModalDate(cell.key)}
                    onKeyDown={(e) => {
                      if (!cell.key) return;
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setModalDate(cell.key);
                      }
                    }}
                  >
                    {cell.key
                      ? pickCalendarPostsForDate(posts, cell.key).map((p) => (
                          <DraggablePostChip key={p.id} post={p} />
                        ))
                      : null}
                  </div>
                )}
              </DroppableDay>
            ))}
          </div>
        </GlassCard>
      </div>

      <DragOverlay>
        {activeDrag ? (
          <div className="max-w-xs rounded-xl border border-white/55 bg-white/85 px-3 py-2 text-xs font-semibold text-slate-800 shadow-xl backdrop-blur-xl">
            {activeDrag.label}
          </div>
        ) : null}
      </DragOverlay>

      <AnimatePresence>
        {modalDate ? (
          <motion.div
            key={modalDate}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-900/25 p-4 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            role="presentation"
            onClick={() => setModalDate(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.98, y: 8 }}
              transition={{ type: "spring", stiffness: 320, damping: 26 }}
              className="w-full max-w-lg"
              onClick={(e) => e.stopPropagation()}
            >
              <GlassCard className="max-h-[85vh] overflow-y-auto p-6 shadow-2xl">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#2563eb]">
                      {modalDate}
                    </p>
                    <h3 className="text-xl font-bold text-slate-900">Edit scheduled post</h3>
                    <p className="mt-1 text-sm text-slate-600">
                      Set time, media placeholders, and publishing status.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="rounded-lg px-2 py-1 text-sm font-semibold text-slate-500 hover:bg-white/60"
                    onClick={() => setModalDate(null)}
                  >
                    Close
                  </button>
                </div>

                <div className="mt-6 space-y-5">
                  {modalPosts.length === 0 ? (
                    <p className="text-sm text-slate-500">No posts on this day yet.</p>
                  ) : (
                    modalPosts.map((p) => (
                      <div key={p.id} className="rounded-xl border border-white/45 bg-white/45 p-4 backdrop-blur-md">
                        <label className="text-xs font-semibold text-slate-600">Copy</label>
                        <textarea
                          className="mt-1 w-full rounded-xl border border-white/50 bg-white/70 px-3 py-2 text-sm text-slate-800 outline-none focus:ring-2 focus:ring-[#7c3aed]/25"
                          rows={3}
                          value={p.copy}
                          onChange={(e) => updatePost(p.id, { copy: e.target.value })}
                        />
                        <div className="mt-3 grid gap-3 sm:grid-cols-2">
                          <div>
                            <label className="text-xs font-semibold text-slate-600">Time</label>
                            <input
                              type="time"
                              className="mt-1 w-full rounded-xl border border-white/50 bg-white/70 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#2563eb]/25"
                              value={p.time ?? ""}
                              onChange={(e) => updatePost(p.id, { time: e.target.value })}
                            />
                          </div>
                          <div>
                            <label className="text-xs font-semibold text-slate-600">Status</label>
                            <select
                              className="mt-1 w-full rounded-xl border border-white/50 bg-white/70 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#2563eb]/25"
                              value={p.status}
                              onChange={(e) =>
                                updatePost(p.id, { status: e.target.value as PostStatus })
                              }
                            >
                              <option value="draft">Draft</option>
                              <option value="scheduled">Scheduled</option>
                              <option value="published">Published</option>
                            </select>
                          </div>
                        </div>
                        <div className="mt-3">
                          <label className="text-xs font-semibold text-slate-600">
                            Media placeholders
                          </label>
                          <input
                            type="text"
                            placeholder="e.g. carousel slide 1–3, hero video rough cut"
                            className="mt-1 w-full rounded-xl border border-white/50 bg-white/70 px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[#7c3aed]/25"
                            value={p.mediaNote ?? ""}
                            onChange={(e) => updatePost(p.id, { mediaNote: e.target.value })}
                          />
                        </div>
                        <div className="mt-4 flex flex-wrap gap-2">
                          <GlowingButton
                            type="button"
                            variant="ghost"
                            className="text-red-600"
                            onClick={() => deletePost(p.id)}
                          >
                            Delete
                          </GlowingButton>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <div className="mt-6 flex justify-end gap-2">
                  <GlowingButton type="button" variant="ghost" onClick={() => setModalDate(null)}>
                    Done
                  </GlowingButton>
                </div>
              </GlassCard>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </DndContext>
  );
}
