import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from "react";
import { getInitialData } from "@/lib/initialData";
import { loadContent } from "@/lib/publicData";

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

const sameContent = (a: ContentMap, b: ContentMap) => {
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every((k) => a[k] === b[k]);
};

export const SiteContentProvider = ({ children }: { children: ReactNode }) => {
  const [supabaseMap, setSupabaseMap] = useState<ContentMap>({});
  const [supabaseLoaded, setSupabaseLoaded] = useState(false);
  // Pages written at build time carry their own copy of the content. The first
  // render must match that HTML, so the browser cache is only used without it.
  const [content, setContent] = useState<ContentMap>(() => getInitialData()?.content ?? readCache());
  const [loading, setLoading] = useState<boolean>(() => Object.keys(content).length === 0);

  // Mirror the Supabase map into state + the local cache.
  useEffect(() => {
    if (!supabaseLoaded) return;
    setContent((prev) => (sameContent(prev, supabaseMap) ? prev : supabaseMap));
    writeCache(supabaseMap);
  }, [supabaseMap, supabaseLoaded]);

  // ── Supabase: initial fetch + realtime ──────────────────────────────────
  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};

    loadContent()
      .then((map) => {
        if (!active) return;
        setSupabaseMap(map);
        setSupabaseLoaded(true);
      })
      .catch(() => {
        // Keep the content we already have.
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    import("@/integrations/supabase/client").then(({ supabase }) => {
      if (!active) return;
      const channel = supabase
        .channel("site_content_realtime")
        .on(
          "postgres_changes",
          { event: "*", schema: "public", table: "site_content" },
          (payload) => {
            if (payload.eventType === "DELETE") {
              const { key } = payload.old as { key?: string };
              if (key) {
                setSupabaseMap((prev) => {
                  const next = { ...prev };
                  delete next[key];
                  return next;
                });
              }
            } else {
              const row = payload.new as { key: string; value: string };
              if (row.key) {
                setSupabaseMap((prev) => ({ ...prev, [row.key]: row.value }));
              }
            }
          },
        )
        .subscribe();
      unsubscribe = () => {
        supabase.removeChannel(channel);
      };
    }).catch(() => {
      // Live updates are optional; the page works without them.
    });

    return () => {
      active = false;
      unsubscribe();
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
