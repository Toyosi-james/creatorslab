"use client";

import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Clock,
  ExternalLink,
  Link2,
  Shield,
  Unlink,
  Users,
  X,
  Zap,
} from "lucide-react";

import { PageHeader } from "@/components/layout/app-shell";
import { SocialIcon } from "@/components/icons/social-icons";
import { MotionPage, MotionSpinner } from "@/components/motion";
import { Button } from "@/components/ui/button";
import { CONNECTED_PLATFORMS } from "@/constants/platforms";
import { cn } from "@/lib/cn";
import { accountsService } from "@/services/accounts";
import { useToast } from "@/providers/toast-provider";

function ConnectModal({ platform, oauthReady, onConnect, onClose, isConnecting }) {
  const steps = [
    {
      icon: Shield,
      title: "Authorize access",
      description: `You'll be redirected to ${platform.label} to grant read-only access to your profile.`,
    },
    {
      icon: Zap,
      title: "Sync your profile",
      description: "We import your username, follower count, and public info — nothing is posted.",
    },
    {
      icon: Users,
      title: "Tailored content",
      description: `Content Studio will optimize captions for ${platform.label}'s style and character limits.`,
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 p-4 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.97 }}
        transition={{ type: "spring", stiffness: 400, damping: 30 }}
        className="glass-card w-full max-w-md rounded-2xl p-4 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between sm:mb-6">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-xl sm:h-12 sm:w-12"
              style={{ backgroundColor: `${platform.color}18`, color: platform.color }}
            >
              <SocialIcon platformId={platform.id} className="h-5 w-5 sm:h-6 sm:w-6" />
            </div>
            <div>
              <h3 className="text-base font-semibold">Connect {platform.label}</h3>
              <p className="text-xs text-muted-foreground">{platform.description}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted/50 hover:text-foreground"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {oauthReady ? (
          <>
            <div className="space-y-4">
              <p className="field-label">How it works</p>
              {steps.map((step, i) => {
                const Icon = step.icon;
                return (
                  <div key={i} className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-subtle">
                      <Icon className="h-4 w-4 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{step.title}</p>
                      <p className="text-xs leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="mt-4 flex gap-2 sm:mt-6">
              <Button variant="secondary" className="flex-1" onClick={onClose}>
                Cancel
              </Button>
              <Button
                className="flex-1"
                isLoading={isConnecting}
                onClick={onConnect}
                style={{ backgroundColor: platform.color }}
              >
                <ExternalLink className="h-4 w-4" />
                Connect {platform.label}
              </Button>
            </div>

            <p className="mt-4 text-center text-[10px] text-muted-foreground">
              We never post on your behalf. You can disconnect at any time.
            </p>
          </>
        ) : (
          <>
            <div className="flex flex-col items-center py-4 text-center">
              <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-accent-subtle">
                <Clock className="h-5 w-5 text-accent" />
              </div>
              <p className="text-sm font-medium">Coming soon</p>
              <p className="mt-2 max-w-xs text-xs leading-relaxed text-muted-foreground">
                {platform.label} integration is on the way. You'll be able to connect your account
                and get tailored content optimized for the platform.
              </p>
            </div>

            <Button variant="secondary" className="mt-4 w-full" onClick={onClose}>
              Got it
            </Button>
          </>
        )}
      </motion.div>
    </motion.div>
  );
}

function PlatformCard({ platform, connection, oauthReady, isBusy, onConnect, onDisconnect }) {
  const connected = !!connection?.connected;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "glass-card overflow-hidden rounded-xl transition-all",
        connected && "ring-1 ring-accent/20",
      )}
    >
      <div className="h-1 w-full" style={{ backgroundColor: platform.color }} />
      <div className="p-4 sm:p-5">
        <div className="flex items-start gap-3 sm:gap-4">
          <div
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12"
            style={{ backgroundColor: `${platform.color}18`, color: platform.color }}
          >
            <SocialIcon platformId={platform.id} className="h-5 w-5 sm:h-6 sm:w-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <h3 className="text-sm font-semibold">{platform.label}</h3>
              {connected ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-success-muted px-2 py-0.5 text-[10px] font-semibold text-success">
                  <Check className="h-3 w-3" />
                  Connected
                </span>
              ) : !oauthReady ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-accent-subtle px-2 py-0.5 text-[10px] font-medium text-accent-hover">
                  <Clock className="h-3 w-3" />
                  Coming soon
                </span>
              ) : null}
            </div>
            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
              {platform.description}
            </p>
          </div>
        </div>

        {connected ? (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/40 bg-card/30 px-3 py-2.5 sm:mt-4 sm:px-4 sm:py-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium">{connection.username}</p>
              <p className="text-[10px] text-muted-foreground">
                Connected {new Date(connection.connectedAt).toLocaleDateString()}
              </p>
            </div>
            <div className="flex items-center gap-4 text-center">
              {connection.followers ? (
                <div>
                  <p className="text-sm font-semibold">{connection.followers}</p>
                  <p className="text-[10px] text-muted-foreground">Followers</p>
                </div>
              ) : null}
              {connection.postsCount != null ? (
                <div>
                  <p className="text-sm font-semibold">{connection.postsCount}</p>
                  <p className="text-[10px] text-muted-foreground">Posts</p>
                </div>
              ) : null}
            </div>
          </div>
        ) : (
          <p className="mt-3 text-[11px] text-accent-hover">{platform.style}</p>
        )}

        <div className="mt-4">
          {connected ? (
            <Button
              variant="secondary"
              size="sm"
              isLoading={isBusy}
              onClick={() => onDisconnect(platform.id)}
              className="w-full"
            >
              <Unlink className="h-3.5 w-3.5" />
              Disconnect
            </Button>
          ) : (
            <Button
              size="sm"
              isLoading={isBusy}
              onClick={() => onConnect(platform)}
              className="w-full"
              variant={oauthReady ? "primary" : "secondary"}
            >
              {oauthReady ? (
                <>
                  <Link2 className="h-3.5 w-3.5" />
                  Connect {platform.label}
                </>
              ) : (
                <>
                  <Clock className="h-3.5 w-3.5" />
                  Coming soon
                </>
              )}
            </Button>
          )}
        </div>
      </div>
    </motion.div>
  );
}

export function ConnectedAccountsView() {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const [connections, setConnections] = useState({});
  const [oauthStatus, setOauthStatus] = useState({});
  const [loadingId, setLoadingId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [connectingPlatform, setConnectingPlatform] = useState(null);

  const load = useCallback(async () => {
    setIsLoading(true);
    try {
      const [conns, status] = await Promise.all([
        accountsService.getConnections(),
        accountsService.getOAuthStatus(),
      ]);
      setConnections(conns);
      setOauthStatus(status);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    const connectedPlatform = searchParams.get("connected");
    const connectionDataRaw = searchParams.get("data");
    const error = searchParams.get("error");
    const errorPlatform = searchParams.get("platform");

    if (connectedPlatform && connectionDataRaw) {
      try {
        const data = JSON.parse(decodeURIComponent(connectionDataRaw));
        const updated = accountsService.saveOAuthConnection(connectedPlatform, data);
        setConnections(updated);
        const platformName =
          CONNECTED_PLATFORMS.find((p) => p.id === connectedPlatform)?.label ?? connectedPlatform;
        toast({ title: `${platformName} connected successfully`, variant: "success" });
      } catch {
        toast({ title: "Failed to save connection", variant: "error" });
      }
      window.history.replaceState({}, "", "/accounts");
    }

    if (error) {
      const platformName =
        CONNECTED_PLATFORMS.find((p) => p.id === errorPlatform)?.label ?? errorPlatform;
      const messages = {
        invalid_state: "Security check failed. Please try again.",
        not_configured: `${platformName} integration is coming soon.`,
        exchange_failed: `Could not complete ${platformName} login. Please try again.`,
        access_denied: "You declined the authorization request.",
      };
      toast({
        title: `${platformName} connection failed`,
        description: messages[error] ?? error,
        variant: "error",
      });
      window.history.replaceState({}, "", "/accounts");
    }
  }, [searchParams, toast]);

  function handleStartConnect(platform) {
    if (oauthStatus[platform.id]) {
      setConnectingPlatform(platform);
    } else {
      setConnectingPlatform(platform);
    }
  }

  function handleOAuthRedirect() {
    if (!connectingPlatform) return;
    setLoadingId(connectingPlatform.id);
    accountsService.startOAuthConnect(connectingPlatform.id);
  }

  async function handleDisconnect(platformId) {
    setLoadingId(platformId);
    try {
      const next = await accountsService.disconnect(platformId);
      setConnections(next);
      toast({ title: "Account disconnected" });
    } finally {
      setLoadingId(null);
    }
  }

  const connectedCount = Object.values(connections).filter((c) => c?.connected).length;

  return (
    <>
      <PageHeader
        variant="featured"
        eyebrow="Accounts"
        title="Connected"
        titleHighlight="platforms"
        description="Link your social accounts to tailor caption style and formatting."
      />
      <MotionPage className="space-y-4 sm:space-y-6">
        <div className="surface-panel flex flex-col gap-3 rounded-2xl px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4">
          <div>
            <p className="field-label mb-1">Status</p>
            <p className="text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{connectedCount}</span> of{" "}
              {CONNECTED_PLATFORMS.length} platforms connected
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {CONNECTED_PLATFORMS.map((p) => {
              const connected = !!connections[p.id]?.connected;
              return (
                <span
                  key={p.id}
                  title={`${p.label} — ${connected ? "connected" : "not connected"}`}
                  className={cn(
                    "flex h-7 w-7 items-center justify-center rounded-lg transition-all",
                    connected
                      ? "bg-accent-subtle ring-1 ring-accent/30"
                      : "bg-muted/30 opacity-40",
                  )}
                  style={connected ? { color: p.color } : undefined}
                >
                  <SocialIcon platformId={p.id} className="h-3.5 w-3.5" />
                </span>
              );
            })}
          </div>
        </div>

        {isLoading ? (
          <div className="flex min-h-[30vh] items-center justify-center">
            <MotionSpinner />
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CONNECTED_PLATFORMS.map((platform) => (
              <PlatformCard
                key={platform.id}
                platform={platform}
                connection={connections[platform.id]}
                oauthReady={!!oauthStatus[platform.id]}
                isBusy={loadingId === platform.id}
                onConnect={handleStartConnect}
                onDisconnect={handleDisconnect}
              />
            ))}
          </div>
        )}
      </MotionPage>

      <AnimatePresence>
        {connectingPlatform ? (
          <ConnectModal
            platform={connectingPlatform}
            oauthReady={!!oauthStatus[connectingPlatform.id]}
            isConnecting={loadingId === connectingPlatform.id}
            onConnect={handleOAuthRedirect}
            onClose={() => setConnectingPlatform(null)}
          />
        ) : null}
      </AnimatePresence>
    </>
  );
}
