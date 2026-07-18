"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  BookmarkPlus,
  Copy,
  Hash,
  ImageIcon,
  PenLine,
  RefreshCw,
  Sparkles,
} from "lucide-react";

import { PageHeader } from "@/components/layout/app-shell";
import { MotionSpinner } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  CONTENT_TYPES,
  WRITING_TONES,
  getContentType,
  getTone,
} from "@/constants/content";
import { CONNECTED_PLATFORMS, getPlatform } from "@/constants/platforms";
import { ContentReviewPanel } from "@/features/ai-studio/components/content-review-panel";
import { MediaUpload } from "@/features/ai-studio/components/media-upload";
import { cn } from "@/lib/cn";
import { prepareMediaForApi } from "@/lib/media-frame";
import { formatHashtags, generateContent } from "@/services/ai";
import { contentLibraryService } from "@/services/content-library";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/providers/toast-provider";

const MODES = [
  { id: "media", label: "Media", icon: ImageIcon },
  { id: "text", label: "Text", icon: PenLine },
];

function ChoicePill({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs transition-colors",
        active
          ? "border-accent/40 bg-accent-subtle font-medium text-accent-hover"
          : "border-border/60 text-muted-foreground hover:border-accent/20 hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function ModeToggle({ mode, onChange }) {
  return (
    <div className="flex flex-col items-start gap-1.5 sm:items-end">
      <span className="field-label">Start from</span>
      <div
        role="tablist"
        aria-label="Input source"
        className="relative inline-flex rounded-full border border-border/60 bg-card/40 p-1"
      >
        {MODES.map(({ id, label, icon: Icon }) => {
          const active = mode === id;

          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChange(id)}
              className={cn(
                "relative z-10 inline-flex min-w-[6rem] items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-medium transition-colors sm:min-w-[7rem] sm:px-4",
                active ? "text-accent-foreground" : "text-muted-foreground hover:text-foreground",
              )}
            >
              {active ? (
                <motion.span
                  layoutId="studio-mode-toggle"
                  className="absolute inset-0 rounded-full bg-accent shadow-sm"
                  transition={{ type: "spring", stiffness: 500, damping: 35 }}
                />
              ) : null}
              <Icon className="relative z-10 h-3.5 w-3.5" />
              <span className="relative z-10">From {label.toLowerCase()}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export function AiStudioView() {
  const { user } = useAuth();
  const { toast } = useToast();

  const [mode, setMode] = useState("media");
  const [topic, setTopic] = useState("");
  const [context, setContext] = useState("");
  const [platform, setPlatform] = useState("instagram");
  const [tone, setTone] = useState(user?.defaultTone ?? "professional");
  const [contentType, setContentType] = useState("caption");
  const [useEmojis, setUseEmojis] = useState(true);

  const [mediaFile, setMediaFile] = useState(null);
  const [mediaPreview, setMediaPreview] = useState(null);
  const [mediaType, setMediaType] = useState(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [result, setResult] = useState(null);
  const [editedContent, setEditedContent] = useState("");
  const [editedHashtags, setEditedHashtags] = useState([]);
  const [apiConfigured, setApiConfigured] = useState(null);

  const typeMeta = getContentType(contentType);
  const showHashtags =
    editedHashtags.length > 0 ||
    typeMeta.autoHashtags ||
    contentType === "hashtags";
  const canGenerate = mode === "media" ? !!mediaFile : topic.trim().length > 0;

  useEffect(() => {
    if (user?.defaultTone) setTone(user.defaultTone);
    if (user?.preferredPlatforms?.[0]) setPlatform(user.preferredPlatforms[0]);
  }, [user]);

  useEffect(() => {
    fetch("/api/config-status")
      .then((r) => r.json())
      .then((data) => setApiConfigured(data.aiConfigured))
      .catch(() => setApiConfigured(false));
  }, []);

  const clearMedia = useCallback(() => {
    if (mediaPreview?.startsWith("blob:")) URL.revokeObjectURL(mediaPreview);
    setMediaFile(null);
    setMediaPreview(null);
    setMediaType(null);
  }, [mediaPreview]);

  const handleGenerate = useCallback(async () => {
    if (mode === "media" && !mediaFile) {
      toast({ title: "Upload an image or video first", variant: "error" });
      return;
    }
    if (mode === "text" && !topic.trim()) {
      toast({ title: "Add a topic first", variant: "error" });
      return;
    }

    setIsGenerating(true);
    setResult(null);

    try {
      let imageBase64;
      let mimeType;
      let fromVideo = false;

      if (mode === "media" && mediaFile) {
        const prepared = await prepareMediaForApi(mediaFile, mediaType);
        imageBase64 = prepared.imageBase64;
        mimeType = prepared.mimeType;
        fromVideo = prepared.fromVideo;
      }

      const generated = await generateContent({
        mode,
        topic: topic.trim(),
        context: context.trim(),
        platform,
        tone,
        contentType,
        useEmojis,
        imageBase64,
        mimeType,
        fromVideo,
        fileName: mediaFile?.name,
      });

      setResult(generated);
      setEditedContent(generated.content);
      setEditedHashtags(generated.hashtags ?? []);
    } catch (err) {
      toast({ title: "Generation failed", description: err.message, variant: "error" });
    } finally {
      setIsGenerating(false);
    }
  }, [
    mode,
    mediaFile,
    mediaType,
    topic,
    context,
    platform,
    tone,
    contentType,
    useEmojis,
    toast,
  ]);

  useEffect(() => {
    function onKeyDown(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && canGenerate && !isGenerating) {
        e.preventDefault();
        handleGenerate();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [canGenerate, isGenerating, handleGenerate]);

  function getFullText() {
    if (contentType === "hashtags") return formatHashtags(editedHashtags);
    if (!editedHashtags.length) return editedContent;
    return `${editedContent.trim()}\n\n${formatHashtags(editedHashtags)}`;
  }

  async function handleCopy(full = true) {
    await navigator.clipboard.writeText(full ? getFullText() : editedContent);
    toast({ title: "Copied to clipboard", variant: "success" });
  }

  async function handleCopyHashtags() {
    await navigator.clipboard.writeText(formatHashtags(editedHashtags));
    toast({ title: "Hashtags copied", variant: "success" });
  }

  async function handleSave() {
    if (!editedContent.trim() && !editedHashtags.length) return;
    const title =
      mode === "media"
        ? mediaFile?.name?.replace(/\.[^.]+$/, "") || `${typeMeta.label} content`
        : topic.trim() || editedContent.slice(0, 50);

    await contentLibraryService.save({
      title,
      content: getFullText(),
      body: editedContent,
      hashtags: editedHashtags,
      platform,
      tone,
      contentType,
      source: mode,
      mediaType,
      review: result?.review,
    });
    toast({ title: "Saved to library", variant: "success" });
  }

  return (
    <div className="w-full">
      {apiConfigured === false ? (
        <div className="mb-4 rounded-lg border border-warning/30 bg-warning-muted px-3 py-2.5 text-xs text-muted-foreground sm:mb-6 sm:px-4 sm:py-3 sm:text-sm">
          <span className="font-medium text-warning">API key missing.</span> Add{" "}
          <code className="rounded bg-muted px-1 text-xs">GEMINI_API_KEY</code> to{" "}
          <code className="rounded bg-muted px-1 text-xs">.env.local</code> and restart the server.
        </div>
      ) : null}

      <PageHeader
        variant="featured"
        eyebrow="Create"
        title="Content"
        titleHighlight="Studio"
        description="Generate captions, hooks, scripts, and hashtags for your posts."
        actions={<ModeToggle mode={mode} onChange={setMode} />}
      />

      <div className="grid gap-6 sm:gap-8 lg:grid-cols-2 lg:items-start">
        {/* Left — controls */}
        <div className="space-y-5 sm:space-y-6">
          {mode === "media" ? (
            <div className="space-y-3">
              <MediaUpload
                file={mediaFile}
                previewUrl={mediaPreview}
                mediaType={mediaType}
                onSelect={({ file, previewUrl, mediaType: type }) => {
                  if (mediaPreview?.startsWith("blob:")) URL.revokeObjectURL(mediaPreview);
                  setMediaFile(file);
                  setMediaPreview(previewUrl);
                  setMediaType(type);
                }}
                onClear={clearMedia}
              />
              <Input
                id="context"
                placeholder="Optional context — what's in this media?"
                value={context}
                onChange={(e) => setContext(e.target.value)}
              />
            </div>
          ) : (
            <div className="space-y-3">
              <Input
                id="topic"
                placeholder="What's your post about?"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
              />
              <Textarea
                id="text-context"
                placeholder="Optional — audience, angle, key points..."
                value={context}
                onChange={(e) => setContext(e.target.value)}
                className="min-h-[100px]"
              />
            </div>
          )}

          <div>
            <p className="field-label mb-2">Format</p>
            <div className="flex flex-wrap gap-1.5">
              {CONTENT_TYPES.map((type) => (
                <ChoicePill
                  key={type.id}
                  active={contentType === type.id}
                  onClick={() => setContentType(type.id)}
                >
                  {type.emoji} {type.label}
                </ChoicePill>
              ))}
            </div>
          </div>

          <div>
            <p className="field-label mb-2">Platform</p>
            <div className="flex flex-wrap gap-1.5">
              {CONNECTED_PLATFORMS.map((item) => (
                <ChoicePill
                  key={item.id}
                  active={platform === item.id}
                  onClick={() => setPlatform(item.id)}
                >
                  <span
                    className="h-2 w-2 shrink-0 rounded-full ring-1 ring-white/10"
                    style={{ backgroundColor: item.color }}
                  />
                  {item.label}
                </ChoicePill>
              ))}
            </div>
          </div>

          <div>
            <p className="field-label mb-2">Tone</p>
            <div className="flex flex-wrap gap-1.5">
              {WRITING_TONES.map((item) => (
                <ChoicePill
                  key={item.id}
                  active={tone === item.id}
                  onClick={() => setTone(item.id)}
                >
                  {item.emoji} {item.label}
                </ChoicePill>
              ))}
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={useEmojis}
              onChange={(e) => setUseEmojis(e.target.checked)}
              className="rounded accent-accent"
            />
            Include emojis
          </label>

          <Button
            className="w-full sm:w-auto"
            size="lg"
            isLoading={isGenerating}
            disabled={!canGenerate}
            onClick={handleGenerate}
          >
            <Sparkles className="h-4 w-4" />
            Generate {typeMeta.label.toLowerCase()}
          </Button>
        </div>

        {/* Right — output */}
        <div className="lg:sticky lg:top-20">
          <AnimatePresence mode="wait">
            {isGenerating ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="flex min-h-[240px] items-center justify-center rounded-xl border border-border/60 bg-card/40 sm:min-h-[360px]"
              >
                <div className="text-center">
                  <MotionSpinner />
                  <p className="mt-3 text-sm text-muted-foreground">Generating…</p>
                </div>
              </motion.div>
            ) : result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <div className="overflow-hidden rounded-xl border border-border/60 bg-card">
                  <div className="flex items-center justify-between gap-2 border-b border-border/50 px-3 py-2 sm:px-4 sm:py-2.5">
                    <span className="text-xs font-medium text-muted-foreground">
                      {typeMeta.emoji} {typeMeta.label}
                    </span>
                    <div className="flex gap-0.5">
                      <Button variant="ghost" size="sm" onClick={() => handleCopy(true)} title="Copy">
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="sm" onClick={handleGenerate} title="Regenerate">
                        <RefreshCw className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="secondary" size="sm" onClick={handleSave}>
                        <BookmarkPlus className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">Save</span>
                      </Button>
                    </div>
                  </div>
                  {contentType !== "hashtags" ? (
                    <Textarea
                      value={editedContent}
                      onChange={(e) => setEditedContent(e.target.value)}
                      className="min-h-[240px] resize-y border-0 bg-transparent focus-visible:ring-0"
                    />
                  ) : null}
                  <p className="border-t border-border/50 px-3 py-2 text-[10px] text-muted-foreground sm:px-4 sm:text-[11px]">
                    {editedContent.length} chars · {getPlatform(platform).label} · {getTone(tone).label}
                  </p>
                </div>

                {showHashtags ? (
                  <div className="rounded-xl border border-border/60 bg-card p-3 sm:p-4">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="flex items-center gap-1.5 text-xs font-medium">
                        <Hash className="h-3.5 w-3.5" />
                        Hashtags
                      </span>
                      <Button variant="ghost" size="sm" onClick={handleCopyHashtags}>
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                    <div className="mb-3 flex flex-wrap gap-1">
                      {editedHashtags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-muted px-2 py-0.5 text-xs text-muted-foreground"
                        >
                          #{tag.replace(/^#/, "")}
                        </span>
                      ))}
                    </div>
                    <Input
                      value={editedHashtags.join(", ")}
                      onChange={(e) =>
                        setEditedHashtags(
                          e.target.value
                            .split(/[,\s]+/)
                            .map((t) => t.replace(/^#/, "").trim())
                            .filter(Boolean),
                        )
                      }
                      placeholder="Edit hashtags"
                      className="text-xs"
                    />
                  </div>
                ) : null}

                <ContentReviewPanel review={result.review} />
              </motion.div>
            ) : (
              <motion.div
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex min-h-[200px] flex-col items-center justify-center rounded-xl border border-dashed border-border/50 bg-card/20 px-4 text-center sm:min-h-[360px] sm:px-6"
              >
                <Sparkles className="mb-3 h-8 w-8 text-muted-foreground/50" />
                <p className="text-sm text-muted-foreground">Your content will show up here</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Saved posts go to your{" "}
                  <Link href="/library" className="text-accent-hover hover:underline">
                    library
                  </Link>
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
