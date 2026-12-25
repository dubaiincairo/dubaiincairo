import { useEffect, useState } from "react";
import {
  getInitialData,
  type CaseStudyDetail,
  type CaseStudyRow,
  type InitialData,
  type JobRow,
  type TestimonialRow,
} from "@/lib/initialData";

// The database client is loaded on demand, so visitors don't wait for it
// before they can see and use a page.
const db = async () => (await import("@/integrations/supabase/client")).supabase;

const CASE_STUDY_COLUMNS =
  "id,slug,client_name,industry,tagline,featured,tags,metric_1_value,metric_1_label,metric_2_value,metric_2_label,metric_3_value,metric_3_label" as const;

const unwrap = <T,>({ data, error }: { data: T | null; error: { message: string } | null }): T => {
  if (error) throw new Error(error.message);
  return data as T;
};

export const loadContent = async (): Promise<Record<string, string>> => {
  const rows = unwrap(await (await db()).from("site_content").select("key,value"));
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
};

export const loadCaseStudies = async (): Promise<CaseStudyRow[]> =>
  unwrap(
    await (await db())
      .from("case_studies")
      .select(CASE_STUDY_COLUMNS)
      .eq("published", true)
      .neq("slug", "")
      .order("sort_order", { ascending: true })
      .order("client_name", { ascending: true }),
  );

/** Null when there is no published case study with this address. */
export const loadCaseStudy = async (slug: string): Promise<CaseStudyDetail | null> =>
  unwrap(
    await (await db())
      .from("case_studies")
      .select(`${CASE_STUDY_COLUMNS},challenge,solution,results` as const)
      .eq("slug", slug)
      .eq("published", true)
      .limit(1),
  )[0] ?? null;

export const loadTestimonials = async (): Promise<TestimonialRow[]> =>
  unwrap(
    await (await db())
      .from("testimonials")
      .select("id,client_name,role,company,content,avatar_url,relation,linkedin_url")
      .eq("published", true)
      .order("sort_order"),
  );

export const loadJobs = async (): Promise<JobRow[]> =>
  unwrap(
    await (await db())
      .from("job_listings")
      .select("id,title,role_overview,responsibilities,requirements,notes,experience")
      .eq("published", true)
      .order("sort_order", { ascending: true })
      .order("title", { ascending: true }),
  );

type ListKey = "caseStudies" | "testimonials" | "jobs";

/**
 * A published list from the CMS: the built-in copy first, then the live one.
 * `data` is undefined while a page without a built-in copy is still loading.
 */
export const usePublicList = <K extends ListKey>(
  key: K,
  load: () => Promise<NonNullable<InitialData[K]>>,
) => {
  const [data, setData] = useState<InitialData[K] | undefined>(() => getInitialData()?.[key]);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    load().then(
      (rows) => active && setData(rows),
      () => active && setFailed(true),
    );
    return () => {
      active = false;
    };
  }, [load]);

  return { data, failed };
};
