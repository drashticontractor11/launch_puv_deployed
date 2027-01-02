"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, getApiErrorMessage } from "@/lib/api-client";
import { useAuthStore, backendRoleToUiRole } from "@/store/auth-store";
import { useDemoStore } from "@/store/demo-store";
import { ROLE_HOME } from "@/constants/navigation";

export default function GoogleOAuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const hasExchanged = useRef(false);

  useEffect(() => {
    if (hasExchanged.current) return;
    hasExchanged.current = true;

    const exchange =
      typeof window !== "undefined"
        ? new URLSearchParams(window.location.search).get("exchange") ?? undefined
        : undefined;

    const apiBase =
      process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";

    fetch(`${apiBase}/auth/google/exchange`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(exchange ? { exchange } : {}),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data?.message || "Google login exchange failed");
        }
        const uiRole = useAuthStore.getState().setSession(data);
        router.replace(ROLE_HOME[uiRole] || "/student");
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : getApiErrorMessage(err));
      });
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center px-6 bg-[var(--bg)] text-[var(--col-primary)]">
      <div className="max-w-md w-full rounded-2xl border border-[var(--line-soft)] bg-white p-8 text-center space-y-4">
        {error ? (
          <>
            <h1 className="text-xl font-bold font-[family-name:var(--font-display)]">Sign-in Failed</h1>
            <p className="text-sm text-[var(--danger)]">{error}</p>
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-xl bg-[var(--col-primary)] px-5 py-2.5 text-sm font-semibold text-white hover:opacity-90"
            >
              Back to Login
            </Link>
          </>
        ) : (
          <>
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-[var(--accent)] border-t-transparent" />
            <h1 className="text-lg font-semibold font-[family-name:var(--font-display)]">Completing Google Sign-in...</h1>
            <p className="text-sm text-[var(--col-secondary)]">Please wait while we verify your PUVerse session.</p>
          </>
        )}
      </div>
    </div>
  );
}
