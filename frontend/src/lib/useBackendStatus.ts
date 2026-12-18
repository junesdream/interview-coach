"use client";

import { useEffect, useState } from "react";
import { getHealth } from "@/lib/api";

// waking = free server may still be asleep, ready = answers, offline = gave up
export type BackendStatus = "waking" | "ready" | "offline";

const RETRY_MS = 5_000;
const GIVE_UP_MS = 90_000;

// Calls /health on page load (this wakes the server) and again every 5 s until it answers
export function useBackendStatus(): BackendStatus {
  const [status, setStatus] = useState<BackendStatus>("waking");

  useEffect(() => {
    const start = Date.now();
    let finished = false;

    function finish(result: BackendStatus) {
      finished = true;
      clearInterval(timer);
      setStatus(result);
    }

    async function check() {
      try {
        await getHealth();
        if (!finished) finish("ready");
      } catch {
        if (!finished && Date.now() - start >= GIVE_UP_MS) finish("offline");
      }
    }

    const timer = setInterval(check, RETRY_MS);
    check();
    return () => {
      finished = true;
      clearInterval(timer);
    };
  }, []);

  return status;
}
