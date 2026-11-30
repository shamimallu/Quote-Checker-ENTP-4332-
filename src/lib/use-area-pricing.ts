"use client";

import { useEffect, useState } from "react";
import type { AreaPricing } from "@/lib/area-pricing";

type Lookup = { zip: string; area: AreaPricing | null; error: string | null };

const LOOKUP_FAILED = "Could not look up this area. Check your connection and refresh.";

// The area figures for a ZIP. All of them are empty while it loads or when there is no ZIP.
export function useAreaPricing(zip: string | null) {
  const [lookup, setLookup] = useState<Lookup | null>(null);

  useEffect(() => {
    if (!zip) return;
    let cancelled = false;
    fetch(`/api/area-price?zip=${zip}`)
      .then(async (res) => {
        const data = await res.json();
        if (cancelled) return;
        setLookup(
          res.ok ? { zip, area: data, error: null } : { zip, area: null, error: data.error ?? LOOKUP_FAILED }
        );
      })
      .catch(() => !cancelled && setLookup({ zip, area: null, error: LOOKUP_FAILED }));
    return () => {
      cancelled = true;
    };
  }, [zip]);

  // Ignore the answer for a ZIP the job no longer has.
  const current = lookup && lookup.zip === zip ? lookup : null;
  return { area: current?.area ?? null, error: current?.error ?? null, loading: Boolean(zip) && !current };
}
