import { useEffect, useState } from "react";
import { Loader2, RefreshCw, CheckCircle2, XCircle } from "lucide-react";
import { requestPublishRefresh } from "@/lib/cms/admin-publish-refresh";
import { useAuth } from "@/providers/AuthProvider";
import { useAdminI18n } from "@/providers/LocaleProvider";

const COOLDOWN_MS = 30_000;

type Status = "idle" | "loading" | "success" | "error";

type Props = {
  /** Extra public paths to revalidate (e.g. current blog post `/ar/blog/slug`). */
  extraPaths?: string[];
  className?: string;
};

export function AdminPublishRefreshButton({ extraPaths = [], className = "" }: Props) {
  const { isEditor } = useAuth();
  const { a } = useAdminI18n();
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState("");
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (cooldownUntil <= Date.now()) return;
    const id = window.setInterval(() => setNow(Date.now()), 500);
    return () => window.clearInterval(id);
  }, [cooldownUntil]);

  if (!isEditor) return null;

  const coolingDown = cooldownUntil > now;
  const cooldownSec = coolingDown ? Math.ceil((cooldownUntil - now) / 1000) : 0;
  const disabled = status === "loading" || coolingDown;

  async function handleClick() {
    if (disabled) return;
    setStatus("loading");
    setMessage("");

    try {
      const data = await requestPublishRefresh(extraPaths, a.publishRefreshMustLogin);
      if (!data.ok) {
        throw new Error(data.error || a.publishRefreshFail);
      }

      setStatus("success");
      setMessage(
        a.publishRefreshOk.replace("{n}", String(data.revalidated ?? 0)),
      );
      setCooldownUntil(Date.now() + COOLDOWN_MS);
      setNow(Date.now());
    } catch (err) {
      setStatus("error");
      setMessage(err instanceof Error ? err.message : a.publishRefreshFail);
      setCooldownUntil(Date.now() + COOLDOWN_MS);
      setNow(Date.now());
    }
  }

  return (
    <div className={`flex flex-col items-stretch gap-1.5 sm:items-end ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => void handleClick()}
        className="admin-btn admin-btn-primary inline-flex min-h-10 items-center justify-center gap-2 px-4 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-60"
      >
        {status === "loading" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
            {a.publishRefreshLoading}
          </>
        ) : coolingDown ? (
          <>
            <RefreshCw className="h-4 w-4" aria-hidden />
            {a.publishRefreshCooldown.replace("{n}", String(cooldownSec))}
          </>
        ) : (
          <>
            <RefreshCw className="h-4 w-4" aria-hidden />
            {a.publishRefresh}
          </>
        )}
      </button>
      {status === "success" && message && (
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700" role="status">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {message}
        </p>
      )}
      {status === "error" && message && (
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-destructive" role="alert">
          <XCircle className="h-3.5 w-3.5 shrink-0" aria-hidden />
          {message}
        </p>
      )}
    </div>
  );
}
