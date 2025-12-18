// app/thank-you/ThankYouClient.tsx
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";

export default function ThankYouClient() {
  const router = useRouter();
  const sp = useSearchParams();
  const sessionId = sp.get("session_id");

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId) {
      setError("Missing session_id");
      return;
    }

    let cancelled = false;
    const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

    (async () => {
      // Retry because the webhook that creates/updates the user can lag behind the redirect.
      for (let attempt = 0; attempt < 8; attempt++) {
        const res = await signIn("stripe-session", {
          session_id: sessionId,
          redirect: false,
        });

        if (cancelled) return;

        if (res?.ok) {
          router.replace("/dealer/listings");
          return;
        }

        await sleep(400 * (attempt + 1)); // simple backoff
      }

      setError(
        "Payment verified, but account setup is still processing. Please try again."
      );
    })();

    return () => {
      cancelled = true;
    };
  }, [sessionId, router]);

  if (error) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <p className="text-base text-red-600 dark:text-red-400">{error}</p>
      </div>
    );
  }

  return (
  <div className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
  {/* Spinner wrapper with subtle bg + ring */}
  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-900">
  <div className="flex space-x-1.5" role="status" aria-label="Loading">
    <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 dark:bg-slate-400 [animation-delay:-0.3s]"></span>
    <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 dark:bg-slate-400 [animation-delay:-0.15s]"></span>
    <span className="h-2 w-2 animate-bounce rounded-full bg-slate-400 dark:bg-slate-400"></span>
    <span className="sr-only">Loading...</span>
  </div>
</div>


  {/* Title */}
  <p className="mt-6 text-lg font-semibold text-slate-900 dark:text-slate-50">
    Setting up your dashboard
  </p>

  {/* Subtitle */}
  <p className="mt-2 max-w-sm text-sm text-slate-500 dark:text-slate-400">
    This will only take a moment. You’ll be able to manage your listings and leads as soon as it’s ready.
  </p>
</div>

  );
}
