"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Bookmark,
  Copy,
  CopyPlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";

import { PageHeader } from "@/components/layout/app-shell";
import { MotionCard, MotionPage, MotionSpinner } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { FormSelect } from "@/components/ui/form-select";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getContentType, getTone } from "@/constants/content";
import { CONNECTED_PLATFORMS, getPlatform } from "@/constants/platforms";
import { WRITING_TONES } from "@/constants/content";
import { formatRelativeTime } from "@/lib/time";
import { contentLibraryService } from "@/services/content-library";
import { useToast } from "@/providers/toast-provider";

const PLATFORM_FILTER_OPTIONS = [
  { value: "all", label: "All platforms" },
  ...CONNECTED_PLATFORMS.map((p) => ({ value: p.id, label: p.label })),
];

const TONE_FILTER_OPTIONS = [
  { value: "all", label: "All tones" },
  ...WRITING_TONES.map((t) => ({ value: t.id, label: `${t.emoji} ${t.label}` })),
];

function LibraryCard({ item, onEdit, onDuplicate, onDelete, onCopy }) {
  const platform = getPlatform(item.platform);
  const tone = getTone(item.tone);
  const contentType = getContentType(item.contentType);

  return (
    <MotionCard className="group flex flex-col overflow-hidden rounded-xl border border-border/60 bg-card/40 transition-all hover:border-accent/20 hover:bg-card/70">
      <div className="h-0.5 w-full" style={{ backgroundColor: platform.color }} />
      <div className="flex flex-1 flex-col p-3 sm:p-4">
        <div className="mb-2 flex items-start justify-between gap-2 sm:mb-3 sm:gap-3">
          <div className="min-w-0">
            <span className="mb-2 inline-flex items-center gap-1 rounded-md bg-accent-subtle px-2 py-0.5 text-[10px] font-medium text-accent-hover">
              {contentType.emoji} {contentType.label}
            </span>
            <h3 className="line-clamp-2 text-sm font-semibold leading-snug">{item.title}</h3>
          </div>
          <div className="flex shrink-0 gap-0.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100">
            <button
              type="button"
              title="Edit"
              onClick={() => onEdit(item)}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent/10 hover:text-foreground"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Duplicate"
              onClick={() => onDuplicate(item.id)}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-accent/10 hover:text-foreground"
            >
              <CopyPlus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              title="Delete"
              onClick={() => onDelete(item.id)}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-destructive-muted hover:text-destructive"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <p className="line-clamp-4 flex-1 text-xs leading-relaxed text-muted-foreground">
          {item.content}
        </p>

        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-border/40 pt-3">
          <span
            className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium"
            style={{ backgroundColor: `${platform.color}18`, color: platform.color }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: platform.color }}
            />
            {platform.label}
          </span>
          <span className="rounded-full bg-muted/80 px-2 py-0.5 text-[10px] text-muted-foreground">
            {tone.emoji} {tone.label}
          </span>
          <span className="ml-auto text-[10px] text-muted-foreground">
            {formatRelativeTime(item.updatedAt)}
          </span>
        </div>

        <Button
          variant="secondary"
          size="sm"
          className="mt-3 w-full"
          onClick={() => onCopy(item.content)}
        >
          <Copy className="h-3.5 w-3.5" />
          Copy to clipboard
        </Button>
      </div>
    </MotionCard>
  );
}

export function ContentLibraryView() {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [toneFilter, setToneFilter] = useState("all");
  const [editing, setEditing] = useState(null);
  const [editContent, setEditContent] = useState("");

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      setItems(await contentLibraryService.getAll());
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const filtered = useMemo(() => {
    return items.filter((item) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.content.toLowerCase().includes(q);
      const matchesPlatform = platformFilter === "all" || item.platform === platformFilter;
      const matchesTone = toneFilter === "all" || item.tone === toneFilter;
      return matchesSearch && matchesPlatform && matchesTone;
    });
  }, [items, search, platformFilter, toneFilter]);

  const hasActiveFilters =
    search.trim().length > 0 || platformFilter !== "all" || toneFilter !== "all";

  function clearFilters() {
    setSearch("");
    setPlatformFilter("all");
    setToneFilter("all");
  }

  async function handleCopy(content) {
    await navigator.clipboard.writeText(content);
    toast({ title: "Copied to clipboard", variant: "success" });
  }

  async function handleDelete(id) {
    if (!confirm("Delete this content?")) return;
    await contentLibraryService.delete(id);
    setItems((prev) => prev.filter((i) => i.id !== id));
    toast({ title: "Deleted" });
  }

  async function handleDuplicate(id) {
    const copy = await contentLibraryService.duplicate(id);
    setItems((prev) => [copy, ...prev]);
    toast({ title: "Duplicated", variant: "success" });
  }

  function openEdit(item) {
    setEditing(item);
    setEditContent(item.content);
  }

  async function handleSaveEdit() {
    if (!editing) return;
    const updated = await contentLibraryService.update(editing.id, {
      content: editContent,
      title: editContent.slice(0, 60),
    });
    setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    setEditing(null);
    toast({ title: "Updated", variant: "success" });
  }

  return (
    <>
      <PageHeader
        variant="featured"
        eyebrow="Library"
        title="Saved"
        titleHighlight="content"
        description="Search, edit, and reuse your generated captions, hooks, and posts."
        actions={
          <Link
            href="/create"
            className="btn-primary inline-flex h-10 items-center gap-2 rounded-lg px-4 text-sm"
          >
            <Plus className="h-4 w-4" />
            New content
          </Link>
        }
      />

      <MotionPage className="space-y-4 sm:space-y-6">
        <div className="surface-panel rounded-2xl p-3 sm:p-5">
          <div className="mb-3 flex flex-wrap items-end justify-between gap-2 sm:mb-4 sm:gap-3">
            <div>
              <p className="field-label mb-1">Browse</p>
              <p className="text-sm text-muted-foreground">
                {isLoading ? (
                  "Loading your library…"
                ) : (
                  <>
                    <span className="font-medium text-foreground">{filtered.length}</span>
                    {filtered.length === 1 ? " item" : " items"}
                    {hasActiveFilters ? " matching filters" : " saved"}
                  </>
                )}
              </p>
            </div>
            {hasActiveFilters ? (
              <button
                type="button"
                onClick={clearFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-accent-hover transition-colors hover:text-highlight"
              >
                <X className="h-3.5 w-3.5" />
                Clear filters
              </button>
            ) : null}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_11rem_11rem]">
            <div className="sm:col-span-2 lg:col-span-1">
              <label htmlFor="library-search" className="field-label mb-2 block">
                Search
              </label>
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="library-search"
                  placeholder="Search by title or content…"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            <div>
              <label htmlFor="library-platform" className="field-label mb-2 block">
                Platform
              </label>
              <FormSelect
                id="library-platform"
                value={platformFilter}
                onChange={setPlatformFilter}
                options={PLATFORM_FILTER_OPTIONS}
              />
            </div>
            <div>
              <label htmlFor="library-tone" className="field-label mb-2 block">
                Tone
              </label>
              <FormSelect
                id="library-tone"
                value={toneFilter}
                onChange={setToneFilter}
                options={TONE_FILTER_OPTIONS}
              />
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3">
            <MotionSpinner />
            <p className="text-sm text-muted-foreground">Loading library…</p>
          </div>
        ) : items.length === 0 ? (
          <div className="flex min-h-[36vh] flex-col items-center justify-center rounded-2xl border border-dashed border-border/50 bg-card/20 px-4 py-10 text-center sm:min-h-[44vh] sm:px-6 sm:py-16">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl icon-surface">
              <Bookmark className="h-5 w-5" />
            </div>
            <p className="text-base font-medium">No saved content yet</p>
            <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
              Generate captions and posts in Content Studio, then save them here to reuse later.
            </p>
            <Link
              href="/create"
              className="btn-primary mt-6 inline-flex h-10 items-center gap-2 rounded-lg px-5 text-sm"
            >
              <Plus className="h-4 w-4" />
              Go to Content Studio
            </Link>
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex min-h-[28vh] flex-col items-center justify-center rounded-2xl border border-dashed border-border/50 bg-card/20 px-4 py-10 text-center sm:min-h-[36vh] sm:px-6 sm:py-14">
            <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl icon-surface">
              <Search className="h-5 w-5" />
            </div>
            <p className="text-sm font-medium">No matches found</p>
            <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted-foreground">
              Try a different search term or clear your filters.
            </p>
            <Button variant="secondary" size="sm" className="mt-5" onClick={clearFilters}>
              Clear filters
            </Button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {filtered.map((item) => (
              <LibraryCard
                key={item.id}
                item={item}
                onEdit={openEdit}
                onDuplicate={handleDuplicate}
                onDelete={handleDelete}
                onCopy={handleCopy}
              />
            ))}
          </div>
        )}
      </MotionPage>

      <AnimatePresence>
        {editing ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 p-4 backdrop-blur-sm sm:items-center"
            onClick={() => setEditing(null)}
          >
            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 24 }}
              className="glass-card w-full max-w-lg rounded-2xl p-4 sm:p-6"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="mb-3 flex items-start justify-between gap-2 sm:mb-4 sm:gap-3">
                <div>
                  <p className="field-label mb-1">Edit</p>
                  <h3 className="text-base font-semibold">{editing.title}</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
                  aria-label="Close"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <Textarea
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="min-h-[220px]"
              />
              <div className="mt-4 flex gap-2">
                <Button variant="secondary" className="flex-1" onClick={() => setEditing(null)}>
                  Cancel
                </Button>
                <Button className="flex-1" onClick={handleSaveEdit}>
                  Save changes
                </Button>
              </div>
            </motion.div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
