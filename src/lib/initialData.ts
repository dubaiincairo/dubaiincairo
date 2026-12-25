import type { Tables } from "@/integrations/supabase/types";

export type CaseStudyRow = Pick<
  Tables<"case_studies">,
  | "id" | "slug" | "client_name" | "industry" | "tagline" | "featured" | "tags"
  | "metric_1_value" | "metric_1_label" | "metric_2_value" | "metric_2_label" | "metric_3_value" | "metric_3_label"
>;
export type CaseStudyDetail = CaseStudyRow & Pick<Tables<"case_studies">, "challenge" | "solution" | "results">;
export type TestimonialRow = Pick<
  Tables<"testimonials">,
  "id" | "client_name" | "role" | "company" | "content" | "avatar_url" | "relation" | "linkedin_url"
>;
export type JobRow = Pick<
  Tables<"job_listings">,
  "id" | "title" | "role_overview" | "responsibilities" | "requirements" | "notes" | "experience"
>;

/**
 * Content fetched while the site was built (scripts/prerender.mjs) and written
 * into each page, so the page has its text before any request is made. After
 * loading, the page still fetches the live values from Supabase.
 */
export interface InitialData {
  content: Record<string, string>;
  caseStudies?: CaseStudyRow[];
  caseStudy?: CaseStudyDetail;
  testimonials?: TestimonialRow[];
  jobs?: JobRow[];
}

export const INITIAL_DATA_ID = "dic-data";

let initialData: InitialData | null = null;

export const setInitialData = (data: InitialData | null) => {
  initialData = data;
};

export const getInitialData = () => initialData;

/** Reads the data the build wrote into the page. Null on pages without it. */
export const readInitialData = (): InitialData | null => {
  const text = document.getElementById(INITIAL_DATA_ID)?.textContent;
  if (!text) return null;
  try {
    return JSON.parse(text) as InitialData;
  } catch {
    return null;
  }
};
