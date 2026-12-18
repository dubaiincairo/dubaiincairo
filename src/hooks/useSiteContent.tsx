import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { supabase } from "@/integrations/supabase/client";

// Content is sourced from the Supabase `site_content` table, edited via
// /admin. Clearing a field there (saving "") collapses to the code-level
// fallback in `get()` so the default reappears.

type ContentMap = Record<string, string>;

interface SiteContentContextType {
  content: ContentMap;
  loading: boolean;
  get: (key: string, fallback?: string) => string;
}

const SiteContentContext = createContext<SiteContentContextType>({
  content: {},
  loading: true,
  get: () => "",
});

// Bumped to v4 after adding contact_trust_3 — old caches lacked the key and
// the registry default wouldn't surface until the cache expired naturally.
const CACHE_KEY = "site_content_cache_v4";

const readCache = (): ContentMap => {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
};

const writeCache = (map: ContentMap) => {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(map));
  } catch {
    // Storage quota or privacy mode — non-fatal
  }
};

export const SiteContentProvider = ({ children }: { children: ReactNode }) => {
  const [supabaseMap, setSupabaseMap] = useState<ContentMap>({});
  const [supabaseLoaded, setSupabaseLoaded] = useState(false);
  const [content, setContent] = useState<ContentMap>(() => readCache());
  const [loading, setLoading] = useState<boolean>(() => Object.keys(readCache()).length === 0);

  // Mirror the Supabase map into state + the local cache.
  useEffect(() => {
    if (!supabaseLoaded) return;
    setContent(supabaseMap);
    writeCache(supabaseMap);
  }, [supabaseMap, supabaseLoaded]);

  // ── Supabase: initial fetch + realtime ──────────────────────────────────
  useEffect(() => {
    supabase
      .from("site_content")
      .select("key, value")
      .then(({ data }) => {
        if (data) {
          const map: ContentMap = {};
          data.forEach((row) => (map[row.key] = row.value));
          setSupabaseMap(map);
          setSupabaseLoaded(true);
        }
        setLoading(false);
      });

    const channel = supabase
      .channel("site_content_realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "site_content" },
        (payload) => {
          if (payload.eventType === "DELETE") {
            const old = payload.old as { key?: string };
            if (old.key) {
              setSupabaseMap((prev) => {
                const next = { ...prev };
                delete next[old.key!];
                return next;
              });
            }
          } else {
            const row = payload.new as { key: string; value: string };
            if (row.key) {
              setSupabaseMap((prev) => ({ ...prev, [row.key]: row.value }));
            }
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Treat empty strings the same as missing entries so clearing a field in
  // /admin surfaces the code-level fallback again.
  const get = useCallback(
    (key: string, fallback = "") => {
      const v = content[key];
      if (v === undefined || v === null || v === "") return fallback;
      return v;
    },
    [content],
  );

  return (
    <SiteContentContext.Provider value={{ content, loading, get }}>
      {children}
    </SiteContentContext.Provider>
  );
};

export const useSiteContent = () => useContext(SiteContentContext);
