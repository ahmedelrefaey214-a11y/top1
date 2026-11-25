import { auth } from "@/lib/firebase/auth";

export type PublishRefreshResult = {
  ok: boolean;
  revalidated?: number;
  failed?: number;
  error?: string;
};

/**
 * Client helper: calls /api/admin/publish with Firebase ID token only.
 * REVALIDATE_SECRET never leaves the server.
 */
export async function requestPublishRefresh(
  extraPaths: string[] = [],
  mustLoginMessage = "يلزم تسجيل الدخول أولاً",
): Promise<PublishRefreshResult> {
  const user = auth.currentUser;
  if (!user) {
    return { ok: false, error: mustLoginMessage };
  }

  const token = await user.getIdToken();
  const res = await fetch("/api/admin/publish", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      paths: "phase1",
      extraPaths: extraPaths.filter(Boolean),
    }),
  });

  const data = (await res.json().catch(() => ({}))) as {
    ok?: boolean;
    error?: string;
    revalidated?: number;
    failed?: number;
  };

  if (!res.ok || !data.ok) {
    return {
      ok: false,
      error: data.error || "فشل تحديث الموقع",
      revalidated: data.revalidated,
      failed: data.failed,
    };
  }

  return {
    ok: true,
    revalidated: data.revalidated,
    failed: data.failed,
  };
}
