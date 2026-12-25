import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import type { TablesInsert } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useToast } from "@/hooks/use-toast";
import {
  Loader2, Save, LogOut, ArrowLeft, ChevronDown, ChevronRight, Search, X,
  Type, AlignLeft, MousePointer, Hash, LayoutList,
  Plus, Trash2, Pencil, Star, Eye, EyeOff, BookOpen, Briefcase, Landmark,
  Upload, ImageIcon, GripVertical, Mail, Menu, LayoutDashboard, MessageSquare,
  Globe, Check, Info,
  Home, BarChart3, FileText, Zap, Sparkles, LayoutGrid, User, MapPin, ScrollText,
  Palette, Wrench, Boxes, Building2, Workflow, Compass, Link2, Handshake, TrendingUp, LifeBuoy, type LucideIcon,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { contentRegistry, sectionOrder, sectionLabels, type ContentField } from "@/lib/contentRegistry";
import { cn } from "@/lib/utils";
import {
  DndContext, closestCenter, PointerSensor, useSensor, useSensors, type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext, verticalListSortingStrategy, useSortable, arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { RichTextEditor } from "@/components/admin/RichTextEditor";
import { DashboardPanel } from "@/components/admin/DashboardPanel";
import { ContactSubmissionsPanel } from "@/components/admin/ContactSubmissionsPanel";
import { SupportTicketsPanel } from "@/components/admin/SupportTicketsPanel";
import { TestimonialsPanel } from "@/components/admin/TestimonialsPanel";
import { JobApplicationsPanel } from "@/components/admin/JobApplicationsPanel";

// ─── Icons & labels ──────────────────────────────────────────────────────────

const SECTION_ICONS: Record<string, LucideIcon> = {
  seo: Search,
  nav: Compass, hero: Home, stats: BarChart3, about: Info, edges: Zap,
  values: Sparkles, services: LayoutGrid, founder: User, clients: Handshake,
  tech: Wrench, google: MapPin, legal: ScrollText, contact: Mail, footer: Link2,
  careers: Briefcase, investors: TrendingUp, odoo: Boxes, yanolja: Building2, zoho: Workflow,
  studios: Palette, whatsapp: MessageSquare,
};

const SectionIcon = ({ section, className }: { section: string; className?: string }) => {
  const Icon = SECTION_ICONS[section] ?? FileText;
  return <Icon className={className} />;
};

const sectionDescriptions: Record<string, string> = {
  nav: "Logo name, nav links, CTA button",
  hero: "Headline, sub-headline, CTA buttons, right-side visual card",
  stats: "Key numbers shown below the hero",
  about: "Text copy + dashboard visual (header, metrics, badge)",
  edges: "Why we're different — 6 cards",
  values: "Our core values — 3 cards",
  services: "Six specialised studios",
  founder: "Founder quote & bio",
  clients: "Client names marquee",
  tech: "Tech stack categories & tools",
  google: "Google Maps widget — name, address, rating, links",
  legal: "Company registration details",
  contact: "Contact form labels & copy",
  footer: "Footer tagline & copyright",
  careers: "Hero, Why Join cards, job section labels, how to apply copy",
  odoo: "Page header, hero copy, service tags, 9 suites, CTA — plus Odoo logo upload",
  yanolja: "Hero copy, partner name, logo upload, service tags, 8 products, CTA",
  zoho: "Page header, hero copy, capability tags, 6 suites, CTA — plus Zoho logo upload",
};

const subItemLabels: Record<string, string> = {
  hero:    "Float Card",
  about:   "Step",
  edges:   "Edge",
  values:  "Value",
  careers: "Item",
};

// ─── Per-section explicit layouts (mirror the live page structure) ───────────

type SectionLayout = { label: string; keys: string[] }[];

const SECTION_LAYOUT: Record<string, SectionLayout> = {
  nav: [
    { label: "Brand Wordmark",     keys: ["nav_brand_1", "nav_brand_2", "nav_brand_3", "nav_favicon_url"] },
    { label: "Top-level Links",    keys: ["nav_link_home", "nav_link_services", "nav_link_cases", "nav_link_partnerships", "nav_link_company"] },
    { label: "Services Menu",      keys: ["nav_link_studios", "nav_link_tech"] },
    { label: "Company Menu",       keys: ["nav_link_careers", "nav_link_faq"] },
    { label: "Partnerships Menu",  keys: ["nav_partner_odoo", "nav_partner_yanolja", "nav_partner_zoho"] },
    { label: "CTA",                keys: ["nav_cta"] },
  ],
  hospitality: [
    { label: "Hero",               keys: ["hosp_hero_eyebrow", "hosp_hero_headline_1", "hosp_hero_headline_2", "hosp_hero_desc", "hosp_back_link"] },
    { label: "Stat Cards",         keys: ["hosp_stat_1_value", "hosp_stat_1_label", "hosp_stat_2_value", "hosp_stat_2_label", "hosp_stat_3_value", "hosp_stat_3_label", "hosp_stat_4_value", "hosp_stat_4_label"] },
    { label: "Hero Video Caption", keys: ["hosp_video_title", "hosp_video_credit"] },
    { label: "Dashboard Heading",  keys: ["hosp_manual_eyebrow", "hosp_manual_headline_1", "hosp_manual_headline_2", "hosp_manual_desc"] },
    { label: "Dashboard Badges",   keys: ["hosp_badge_1", "hosp_badge_2", "hosp_badge_3", "hosp_badge_4"] },
    { label: "Call to Action",     keys: ["hosp_cta_title", "hosp_cta_desc", "hosp_cta_btn"] },
    { label: "Footer Link",        keys: ["hosp_footer_link"] },
  ],
  hero: [
    { label: "Copy & CTAs",        keys: ["hero_tagline", "hero_headline", "hero_subheadline", "hero_cta_primary", "hero_cta_secondary"] },
    { label: "Dashboard Card",     keys: ["hero_card_label", "hero_card_trend", "hero_card_value", "hero_card_sublabel"] },
    { label: "Float Card 1",       keys: ["hero_float_1_value", "hero_float_1_label"] },
    { label: "Float Card 2",       keys: ["hero_float_2_value", "hero_float_2_label"] },
    { label: "Float Card 3",       keys: ["hero_float_3_value", "hero_float_3_label"] },
    { label: "Float Card 4",       keys: ["hero_float_4_value", "hero_float_4_label"] },
  ],
  stats: [
    { label: "Stat 1 — Projects",  keys: ["stat_projects", "stat_projects_label"] },
    { label: "Stat 2 — Clients",   keys: ["stat_clients",  "stat_clients_label"] },
    { label: "Stat 3 — Years",     keys: ["stat_years",    "stat_years_label"] },
    { label: "Stat 4 — Digital",   keys: ["stat_digital",  "stat_digital_label"] },
  ],
  about: [
    { label: "Header & Body",      keys: ["about_subtitle", "about_headline", "about_body"] },
    { label: "Step 1",             keys: ["about_step_1_num", "about_step_1_title", "about_step_1_desc"] },
    { label: "Step 2",             keys: ["about_step_2_num", "about_step_2_title", "about_step_2_desc"] },
    { label: "Step 3",             keys: ["about_step_3_num", "about_step_3_title", "about_step_3_desc"] },
  ],
  edges: [
    { label: "Header",             keys: ["edges_subtitle", "edges_headline"] },
    { label: "Card 1",             keys: ["edge_1_title", "edge_1_desc"] },
    { label: "Card 2",             keys: ["edge_2_title", "edge_2_desc"] },
    { label: "Card 3",             keys: ["edge_3_title", "edge_3_desc"] },
  ],
  values: [
    { label: "Header",             keys: ["values_subtitle", "values_headline"] },
    { label: "Value 1",            keys: ["value_1_title", "value_1_desc"] },
    { label: "Value 2",            keys: ["value_2_title", "value_2_desc"] },
    { label: "Value 3",            keys: ["value_3_title", "value_3_desc"] },
  ],
  founder: [
    { label: "Header & Body",      keys: ["founder_subtitle", "founder_headline", "founder_body"] },
    { label: "Portrait & Quote",   keys: ["founder_name", "founder_photo_url", "founder_quote", "founder_attribution"] },
    { label: "Calendly CTA",       keys: ["founder_calendly_url", "founder_cta_label"] },
    { label: "Social Links",       keys: ["founder_facebook", "founder_linkedin", "founder_instagram"] },
  ],
  clients: [
    { label: "Section Copy",       keys: ["clients_subtitle", "clients_headline", "clients_description"] },
  ],
  testimonials: [
    { label: "Section Copy",       keys: ["testimonials_subtitle", "testimonials_headline", "testimonials_subtext"] },
  ],
  tech: [
    { label: "Homepage Teaser",    keys: ["tech_subtitle", "tech_headline", "tech_teaser_desc"] },
    { label: "Full Tech Page",     keys: ["tech_page_headline", "tech_page_subheadline", "tech_page_desc", "tech_desc"] },
    { label: "Tech Page — CTA",    keys: ["tech_cta_title", "tech_cta_desc", "tech_cta_btn"] },
  ],
  google: [
    { label: "Business Info",      keys: ["google_biz_name", "google_biz_category", "google_rating", "google_address"] },
    { label: "Map & CTA",          keys: ["google_maps_link", "google_maps_embed", "google_cta"] },
  ],
  legal: [
    { label: "Header",             keys: ["legal_subtitle", "legal_company_name"] },
    { label: "Fields",             keys: [
      "legal_reg_label",        "legal_reg",
      "legal_membership_label", "legal_membership",
      "legal_tax_label",        "legal_tax",
      "legal_sector_label",     "legal_sector",
    ] },
  ],
  contact: [
    { label: "Section Copy",       keys: ["contact_subtitle", "contact_headline", "contact_subtext"] },
    { label: "Trust Signals",      keys: ["contact_trust_1", "contact_trust_2"] },
    { label: "Form — Labels & Placeholders", keys: [
      "contact_name_label", "contact_name_placeholder",
      "contact_email_label", "contact_email_placeholder",
      "contact_phone_label", "contact_phone_placeholder",
      "contact_service_label",
      "contact_message_label", "contact_message_placeholder",
    ] },
    { label: "Submit & Success",   keys: ["contact_cta", "contact_success_title", "contact_success_msg", "contact_success_btn"] },
    { label: "Pop-up Modal",       keys: ["contact_modal_title"] },
  ],
  footer: [
    { label: "Tagline & Copyright", keys: ["footer_tagline", "footer_copyright"] },
  ],
  studios: [
    { label: "Page Header",        keys: ["studios_page_eyebrow", "studios_page_headline", "studios_page_subheadline", "studios_page_desc"] },
    { label: "Studios Grid",       keys: ["services_subtitle", "services_headline"] },
    { label: "CTA & Back Link",    keys: ["studios_cta_title", "studios_cta_desc", "studios_cta_btn", "studios_back_link"] },
  ],
  careers: [
    { label: "Hero",               keys: ["careers_hero_badge", "careers_hero_headline_1", "careers_hero_headline_2", "careers_hero_body", "careers_hero_pill_1", "careers_hero_pill_2"] },
    { label: "Why DiC",            keys: ["careers_why_badge", "careers_why_headline", "careers_why_headline_accent"] },
    { label: "Preferred Qualifications", keys: ["careers_pref_title", "careers_pref_1", "careers_pref_2"] },
    { label: "Open Roles",         keys: ["careers_jobs_badge", "careers_jobs_headline", "careers_jobs_subtext"] },
    { label: "How to Apply",       keys: ["careers_apply_badge", "careers_apply_headline", "careers_apply_body", "careers_apply_email", "careers_apply_subject"] },
  ],
  odoo: [
    { label: "Partnerships Hero",  keys: ["partnerships_badge", "partnerships_headline", "partnerships_subtext"] },
    { label: "Page Header",        keys: ["odoo_page_badge", "odoo_page_headline", "odoo_page_subtext", "odoo_partner_name", "odoo_logo_url"] },
    { label: "Hero",               keys: ["odoo_badge_label", "odoo_hero_badge", "odoo_hero_h1", "odoo_hero_h1_accent", "odoo_hero_h1_end", "odoo_hero_body_1", "odoo_hero_body_2"] },
    { label: "Suites Section",     keys: ["odoo_suites_badge", "odoo_suites_h2", "odoo_suites_h2_accent"] },
    { label: "CTA",                keys: ["odoo_cta_badge", "odoo_cta_h2", "odoo_cta_body", "odoo_cta_btn"] },
  ],
  yanolja: [
    { label: "Page Header",        keys: ["yan_page_badge", "yan_page_headline", "yan_page_subtext", "yan_partner_name", "yan_logo_url"] },
    { label: "Hero",               keys: ["yan_badge_label", "yan_hero_badge", "yan_hero_h2", "yan_hero_h2_accent", "yan_hero_body"] },
    { label: "Suites Section",     keys: ["yan_suites_badge", "yan_suites_h2", "yan_suites_h2_accent"] },
    { label: "CTA",                keys: ["yan_cta_badge", "yan_cta_h2", "yan_cta_body", "yan_cta_btn"] },
  ],
  zoho: [
    { label: "Page Header",        keys: ["zoho_page_badge", "zoho_page_headline", "zoho_page_subtext", "zoho_partner_name", "zoho_logo_url"] },
    { label: "Hero",               keys: ["zoho_badge_label", "zoho_hero_badge", "zoho_hero_h1", "zoho_hero_h1_accent", "zoho_hero_h1_end", "zoho_hero_body_1", "zoho_hero_body_2"] },
    { label: "Value Body",         keys: ["zoho_value_body"] },
    { label: "Suites Section",     keys: ["zoho_suites_badge", "zoho_suites_h2", "zoho_suites_h2_accent"] },
    { label: "CTA",                keys: ["zoho_cta_badge", "zoho_cta_h2", "zoho_cta_body", "zoho_cta_btn"] },
  ],
  whatsapp: [
    { label: "Phone",            keys: ["wa_phone"] },
    { label: "Teaser Bubble",    keys: ["wa_teaser_title", "wa_teaser_cta"] },
    { label: "Chat Header",      keys: ["wa_header_name", "wa_header_status"] },
    { label: "Opening Message",  keys: ["wa_opener_text", "wa_opener_hint"] },
    { label: "Quick Reply 1",    keys: ["wa_reply_1_label", "wa_reply_1_message"] },
    { label: "Quick Reply 2",    keys: ["wa_reply_2_label", "wa_reply_2_message"] },
    { label: "Quick Reply 3",    keys: ["wa_reply_3_label", "wa_reply_3_message"] },
    { label: "Quick Reply 4",    keys: ["wa_reply_4_label", "wa_reply_4_message"] },
    { label: "Buttons and Note", keys: ["wa_open_label", "wa_footer_note"] },
    { label: "Accessibility",    keys: ["wa_aria_open", "wa_aria_close", "wa_aria_dismiss"] },
  ],
};

// ─── Field-type helpers ───────────────────────────────────────────────────────

type FieldType = "heading" | "body" | "button" | "number" | "text";

function detectFieldType(key: string): FieldType {
  if (/headline|_title/.test(key)) return "heading";
  if (/body|_desc|description|subtext|tagline|quote|attribution/.test(key)) return "body";
  if (/cta|_btn|button/.test(key)) return "button";
  if (/stat_(?!.*_label)/.test(key)) return "number";
  return "text";
}

const fieldTypeConfig: Record<FieldType, { label: string; icon: typeof Type; color: string }> = {
  heading: { label: "Heading",  icon: Type,           color: "text-amber-500  bg-amber-500/10" },
  body:    { label: "Body",     icon: AlignLeft,      color: "text-blue-500   bg-blue-500/10"  },
  button:  { label: "Button",   icon: MousePointer,   color: "text-green-500  bg-green-500/10" },
  number:  { label: "Number",   icon: Hash,           color: "text-purple-500 bg-purple-500/10"},
  text:    { label: "Text",     icon: LayoutList,     color: "text-muted-foreground bg-muted"  },
};

// ─── Grouping within a section ───────────────────────────────────────────────

interface SectionGroups {
  headerFields: ContentField[];
  numbered: Record<string, ContentField[]>;  // "1" → [title, desc], "2" → ...
}

function groupSectionFields(fields: ContentField[]): SectionGroups {
  const headerFields: ContentField[] = [];
  const numbered: Record<string, ContentField[]> = {};
  for (const field of fields) {
    const m = field.key.match(/_(\d+)_/);
    if (m) {
      const n = m[1];
      if (!numbered[n]) numbered[n] = [];
      numbered[n].push(field);
    } else {
      headerFields.push(field);
    }
  }
  return { headerFields, numbered };
}

// ─── Component ───────────────────────────────────────────────────────────────

const Admin = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [dbValues, setDbValues]     = useState<Record<string, string>>({});
  const [edited, setEdited]         = useState<Record<string, string>>({});
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [openSubGroups, setOpenSubGroups] = useState<Record<string, boolean>>({});
  const [search, setSearch]         = useState("");
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [adminTab, setAdminTab]     = useState<AdminTab>("dashboard");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // ── Auth & data load ──
  useEffect(() => {
    const checkAuth = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { navigate("/admin/login"); return; }

      const { data: roles } = await supabase
        .from("user_roles").select("role").eq("user_id", user.id).single();

      if (!roles || roles.role !== "admin") {
        await supabase.auth.signOut();
        navigate("/admin/login");
        return;
      }

      const { data } = await supabase.from("site_content").select("key, value");
      if (data) {
        const map: Record<string, string> = {};
        data.forEach((row) => (map[row.key] = row.value));
        setDbValues(map);
      }
      setLoading(false);
    };
    checkAuth();
  }, [navigate]);

  // ── Activity logger ──
  const logActivity = useCallback(async (
    action: string,
    entityType: string,
    entityLabel: string,
    fieldsChanged?: number,
  ) => {
    const { data: { user } } = await supabase.auth.getUser();
    await supabase.from("admin_activity_log").insert({
      user_email: user?.email ?? null,
      action,
      entity_type: entityType,
      entity_label: entityLabel,
      fields_changed: fieldsChanged ?? null,
    });
  }, []);

  // ── Cmd+S / Ctrl+S shortcut ──
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        if (Object.keys(edited).length > 0 && !saving) handleSave();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  });

  const handleChange = (key: string, value: string) =>
    setEdited((prev) => ({ ...prev, [key]: value }));

  const handleSave = async () => {
    setSaving(true);
    const updates = Object.entries(edited);
    let successCount = 0, errorCount = 0;

    for (const [key, value] of updates) {
      const field = contentRegistry.find((f) => f.key === key);
      const section = field?.section ?? "unknown";
      const label   = field?.label   ?? key;

      // Upsert: insert on first save, update on subsequent saves.
      // Avoids dependency on an updated_at column and race conditions.
      const { error } = await supabase.from("site_content")
        .upsert({ key, value, section, label }, { onConflict: "key" });
      if (error) errorCount++; else successCount++;
    }

    setDbValues((prev) => {
      const next = { ...prev };
      updates.forEach(([k, v]) => (next[k] = v));
      return next;
    });
    setSaving(false);
    setEdited({});

    if (successCount > 0) {
      logActivity("updated", "content", "Site Content", successCount);
    }

    if (errorCount > 0) {
      toast({ title: "Partially saved", description: `${successCount} updated, ${errorCount} failed.`, variant: "destructive" });
    } else {
      toast({ title: "Saved!", description: `${successCount} field${successCount !== 1 ? "s" : ""} updated. Changes are live.` });
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/admin/login");
  };

  const toggleSubGroup = (key: string) =>
    setOpenSubGroups((prev) => ({ ...prev, [key]: !prev[key] }));

  const selectSection = (section: string | null) => {
    setActiveSection(section);
    setOpenSubGroups({});   // reset sub-group states on each section switch
    // scroll main panel back to top
    setTimeout(() => {
      document.querySelector("main")?.scrollTo({ top: 0 });
    }, 0);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const hasEdits   = Object.keys(edited).length > 0;
  const editedKeys = new Set(Object.keys(edited));
  const searchLower = search.toLowerCase();

  const grouped = sectionOrder.reduce<Record<string, typeof contentRegistry>>((acc, section) => {
    acc[section] = contentRegistry.filter((f) => f.section === section);
    return acc;
  }, {});

  const filteredSections = sectionOrder.filter((section) => {
    if (section === "clients") return false;
    if (!search) return true;
    const fields = grouped[section];
    return (
      (sectionLabels[section] || section).toLowerCase().includes(searchLower) ||
      fields.some(
        (f) =>
          f.label.toLowerCase().includes(searchLower) ||
          f.key.toLowerCase().includes(searchLower) ||
          (edited[f.key] ?? dbValues[f.key] ?? f.defaultValue).toLowerCase().includes(searchLower)
      )
    );
  });

  return (
    <div className="min-h-screen bg-background flex">

      {/* ── Sidebar (desktop) ───────────────────────────────────────────── */}
      <aside className="hidden lg:flex flex-col w-72 border-r border-border bg-card/50 sticky top-0 h-screen overflow-hidden shrink-0">
        <SidebarContent
          adminTab={adminTab}
          setAdminTab={(tab) => setAdminTab(tab)}
          activeSection={activeSection}
          selectSection={selectSection}
          hasEdits={hasEdits}
          saving={saving}
          edited={edited}
          handleSave={handleSave}
          handleLogout={handleLogout}
        />
      </aside>

      {/* ── Mobile sidebar (sheet) ───────────────────────────────────────── */}
      <Sheet open={mobileSidebarOpen} onOpenChange={setMobileSidebarOpen}>
        <SheetContent side="left" className="w-72 p-0 flex flex-col">
          <SidebarContent
            adminTab={adminTab}
            setAdminTab={(tab) => { setAdminTab(tab); setMobileSidebarOpen(false); }}
            activeSection={activeSection}
            selectSection={(s) => { selectSection(s); setMobileSidebarOpen(false); }}
            hasEdits={hasEdits}
            saving={saving}
            edited={edited}
            handleSave={handleSave}
            handleLogout={handleLogout}
          />
        </SheetContent>
      </Sheet>

      {/* ── Main ────────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">

        {/* Top bar */}
        <header className="sticky top-0 z-50 bg-background/90 backdrop-blur-lg border-b border-border">
          <div className="max-w-3xl mx-auto px-4 md:px-6 h-14 flex items-center gap-3">
            <div className="flex items-center gap-2 lg:hidden">
              <button
                onClick={() => setMobileSidebarOpen(true)}
                className="w-8 h-8 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              >
                <Menu className="w-4 h-4" />
              </button>
              <h1 className="font-display font-bold text-sm">
                <span className="text-gradient-gold">Content</span> Manager
              </h1>
            </div>

            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={search}
                onChange={(e) => { setSearch(e.target.value); if (adminTab !== "content") setAdminTab("content"); }}
                placeholder="Search any word from the site…"
                className="w-full h-9 pl-9 pr-8 rounded-lg border border-input bg-background text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              {search && (
                <button onClick={() => setSearch("")} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-2 lg:hidden">
              {hasEdits && (
                <Button onClick={handleSave} disabled={saving} size="sm" className="glow-gold font-display h-9 px-3">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                </Button>
              )}
              <Button variant="outline" size="sm" className="h-9 px-3" onClick={handleLogout}>
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </header>

        {adminTab === "dashboard"    && <DashboardPanel />}
        {adminTab === "seo"          && <SEOPanel dbValues={dbValues} edited={edited} onChange={handleChange} onSave={handleSave} saving={saving} />}
        {adminTab === "tickets"      && <SupportTicketsPanel />}
        {adminTab === "contacts"     && <ContactSubmissionsPanel />}
        {adminTab === "applications" && <JobApplicationsPanel />}
        {adminTab === "testimonials" && <TestimonialsPanel logActivity={(action, label) => logActivity(action, "testimonial", label)} />}
        {adminTab === "clients" && (
          <main className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-6 py-6 overflow-y-auto">
            <div className="mb-5">
              <h2 className="font-display font-bold text-lg">Client Logos</h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                Checkbox = show in marquee · green ✓ = logo uploaded · ✕ = clear logo. Hit Save when done.
              </p>
            </div>

            {/* Tip — recommended file specs */}
            <div className="mb-4 flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3.5 py-3">
              <Info className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
              <div className="text-[11px] text-amber-400/90 leading-relaxed space-y-1">
                <p className="font-semibold text-amber-300">Logo file recommendations</p>
                <ul className="list-disc pl-4 space-y-0.5">
                  <li><strong>Format:</strong> SVG (best) or transparent-background PNG. Also accepted: WebP, JPEG, ICO.</li>
                  <li><strong>Dimensions:</strong> ~400×120 px for horizontal wordmarks, ~400×400 px for square / icon logos. Use 2× for crisp retina (e.g. 800×240).</li>
                  <li><strong>Background:</strong> must be transparent — solid backgrounds will render as white blocks.</li>
                  <li><strong>Max size:</strong> 2 MB per file.</li>
                  <li><strong>Color:</strong> the site converts every logo to a white monochrome silhouette, so any source colour works.</li>
                  <li><strong>No logo?</strong> Leave the file empty — the brand name will be shown as a styled text wordmark instead.</li>
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card overflow-hidden mb-4">
              <div className="px-5 py-2.5 bg-muted/30 border-b border-border">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Section Text</span>
              </div>
              {(["clients_subtitle","clients_headline","clients_description"] as const).map((key) => {
                const field = contentRegistry.find((f) => f.key === key)!;
                return (
                  <FieldRow key={key} field={field}
                    value={edited[key] ?? dbValues[key] ?? field.defaultValue}
                    isEdited={editedKeys.has(key)} onChange={handleChange} />
                );
              })}
            </div>
            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="px-5 py-2.5 bg-muted/30 border-b border-border">
                <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Logo Slots</span>
              </div>
              <div className="p-4">
                <ClientsLogoPanel edited={edited} dbValues={dbValues} onChange={handleChange} />
              </div>
            </div>
            {hasEdits && (
              <div className="mt-4 flex justify-end">
                <Button onClick={handleSave} disabled={saving} size="sm">
                  {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Save className="w-4 h-4 mr-1.5" />}
                  {saving ? "Saving…" : "Save Changes"}
                </Button>
              </div>
            )}
          </main>
        )}
        {adminTab === "case-studies" && <CaseStudiesPanel logActivity={logActivity} />}
        {adminTab === "jobs"         && <JobsPanel logActivity={logActivity} />}
        {adminTab === "banks"        && <BanksPanel logActivity={logActivity} />}

        {/* Content tab */}
        {adminTab === "content" && (() => {

          // ── Search mode: show all matching sections expanded ──────────────
          if (search) {
            return (
              <main className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-6 py-6 space-y-4 overflow-y-auto">
                {filteredSections.length === 0 ? (
                  <div className="text-center py-16 text-muted-foreground">
                    <Search className="w-8 h-8 mx-auto mb-3 opacity-40" />
                    <p className="text-sm">No fields match "<strong>{search}</strong>"</p>
                    <button onClick={() => setSearch("")} className="mt-2 text-xs text-primary hover:underline">Clear search</button>
                  </div>
                ) : filteredSections.map((section) => {
                  const fields = grouped[section];
                  if (!fields || fields.length === 0) return null;
                  const visibleFields = fields.filter(
                    (f) =>
                      f.label.toLowerCase().includes(searchLower) ||
                      f.key.toLowerCase().includes(searchLower) ||
                      (edited[f.key] ?? dbValues[f.key] ?? f.defaultValue).toLowerCase().includes(searchLower)
                  );
                  if (visibleFields.length === 0) return null;
                  const { headerFields, numbered } = groupSectionFields(visibleFields);
                  const numberedEntries = Object.entries(numbered).sort(([a], [b]) => Number(a) - Number(b));
                  const subLabel = subItemLabels[section] || "Item";
                  return (
                    <div key={section} className="rounded-xl border border-border bg-card overflow-hidden">
                      <div className="flex items-center gap-3 px-5 py-3 bg-muted/30">
                        <SectionIcon section={section} className="w-4 h-4 text-primary shrink-0" />
                        <span className="text-sm font-display font-bold text-foreground">{sectionLabels[section] || section}</span>
                        <button onClick={() => { setSearch(""); selectSection(section); }}
                          className="ml-auto text-[10px] text-primary hover:underline">Open section →</button>
                      </div>
                      <div className="border-t border-border divide-y divide-border">
                        {headerFields.map((field) => (
                          <FieldRow key={field.key} field={field}
                            value={edited[field.key] ?? dbValues[field.key] ?? field.defaultValue}
                            isEdited={editedKeys.has(field.key)} onChange={handleChange}
                            highlight={search} />
                        ))}
                        {numberedEntries.map(([num, groupFields]) => (
                          <div key={num}>
                            <div className="px-5 py-2 bg-muted/20">
                              <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                                {subLabel} {num}
                              </span>
                            </div>
                            <div className="divide-y divide-border">
                              {groupFields.map((field) => (
                                <FieldRow key={field.key} field={field}
                                  value={edited[field.key] ?? dbValues[field.key] ?? field.defaultValue}
                                  isEdited={editedKeys.has(field.key)} onChange={handleChange}
                                  indent highlight={search} />
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </main>
            );
          }

          // ── Overview: no section selected ─────────────────────────────────
          if (!activeSection) {
            return (
              <main className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-6 py-6 overflow-y-auto">
                <div className="mb-5">
                  <h2 className="font-display font-bold text-lg">Content Sections</h2>
                  <p className="text-xs text-muted-foreground mt-0.5">Pick a section to edit its fields</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {sectionOrder.map((section) => {
                    if (section === "clients") return null;
                    const fields = grouped[section] ?? [];
                    if (fields.length === 0) return null;
                    const editCount = fields.filter((f) => editedKeys.has(f.key)).length;
                    const { numbered } = groupSectionFields(fields);
                    const subCount = Object.keys(numbered).length;
                    const subLabel = subItemLabels[section];
                    return (
                      <button
                        key={section}
                        onClick={() => selectSection(section)}
                        className="text-left rounded-xl border border-border bg-card hover:bg-muted/30 hover:border-primary/30 transition-all p-4 group"
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <SectionIcon section={section} className="w-6 h-6 text-primary" />
                          {editCount > 0 && (
                            <span className="shrink-0 w-5 h-5 flex items-center justify-center rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                              {editCount}
                            </span>
                          )}
                        </div>
                        <p className="font-display font-semibold text-sm text-foreground group-hover:text-primary transition-colors leading-tight">
                          {sectionLabels[section] || section}
                        </p>
                        <p className="text-[11px] text-muted-foreground mt-1 leading-tight line-clamp-2">
                          {subCount > 0
                            ? `${subCount} ${(subLabel || "item").toLowerCase()}s · ${fields.length} fields`
                            : `${fields.length} field${fields.length !== 1 ? "s" : ""}`}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </main>
            );
          }

          // ── Single-section drill-in view ──────────────────────────────────
          const fields = grouped[activeSection] ?? [];
          const editCount = fields.filter((f) => editedKeys.has(f.key)).length;

          // Use the explicit layout if defined; otherwise build a fallback layout
          // from groupSectionFields so every section still renders as accordions.
          let layout: SectionLayout = SECTION_LAYOUT[activeSection] ?? [];
          if (layout.length === 0) {
            const { headerFields, numbered } = groupSectionFields(fields);
            const subLabel = subItemLabels[activeSection] || "Item";
            const fallback: SectionLayout = [];
            if (headerFields.length > 0) {
              fallback.push({ label: "Section Copy", keys: headerFields.map((f) => f.key) });
            }
            Object.entries(numbered)
              .sort(([a], [b]) => Number(a) - Number(b))
              .forEach(([num, groupFields]) => {
                fallback.push({ label: `${subLabel} ${num}`, keys: groupFields.map((f) => f.key) });
              });
            layout = fallback;
          }

          return (
            <main className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-6 py-6 overflow-y-auto">
              {/* Breadcrumb */}
              <div className="flex items-center gap-2 mb-5">
                <button
                  onClick={() => selectSection(null)}
                  className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" /> All Sections
                </button>
                <span className="text-muted-foreground/40">/</span>
                <span className="flex items-center gap-1.5 text-sm font-semibold text-foreground">
                  <SectionIcon section={activeSection} className="w-4 h-4 text-primary shrink-0" />
                  {sectionLabels[activeSection] || activeSection}
                </span>
                {editCount > 0 && (
                  <span className="ml-auto text-xs font-semibold text-primary">{editCount} unsaved</span>
                )}
              </div>

              {/* Nav-only: drag-and-drop ordering of top-level items */}
              {activeSection === "nav" && (
                <div className="rounded-xl border border-border bg-card overflow-hidden mb-3">
                  <div className="px-5 py-2.5 bg-muted/30 border-b border-border flex items-center gap-2">
                    <GripVertical className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">Top-level Order</span>
                    <span className="text-[10px] text-muted-foreground/70 ml-auto">drag to reorder</span>
                  </div>
                  <div className="p-4">
                    <NavOrderPanel edited={edited} dbValues={dbValues} onChange={handleChange} />
                  </div>
                </div>
              )}

              <div className="space-y-2">
                {layout.map((group) => {
                  const groupKey = `${activeSection}:${group.label}`;
                  const isOpen = openSubGroups[groupKey] ?? false;
                  const groupFields = group.keys
                    .map((k) => contentRegistry.find((f) => f.key === k))
                    .filter((f): f is ContentField => Boolean(f));
                  if (groupFields.length === 0) return null;
                  const groupEditCount = groupFields.filter((f) => editedKeys.has(f.key)).length;

                  return (
                    <div key={groupKey} className="rounded-xl border border-border bg-card overflow-hidden">
                      <button
                        onClick={() => toggleSubGroup(groupKey)}
                        className="w-full flex items-center gap-3 px-5 py-3 hover:bg-muted/30 transition-colors text-left"
                      >
                        <span className="flex-1 text-sm font-display font-semibold text-foreground truncate">
                          {group.label}
                        </span>
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          {groupFields.length} field{groupFields.length !== 1 ? "s" : ""}
                        </span>
                        {groupEditCount > 0 && (
                          <span className="shrink-0 text-[9px] uppercase tracking-wider font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded">
                            {groupEditCount} edited
                          </span>
                        )}
                        <ChevronDown className={cn("w-3.5 h-3.5 text-muted-foreground transition-transform shrink-0", isOpen && "rotate-180")} />
                      </button>

                      {isOpen && (
                        <div className="border-t border-border divide-y divide-border">
                          {groupFields.map((field) => (
                            <FieldRow
                              key={field.key}
                              field={field}
                              value={edited[field.key] ?? dbValues[field.key] ?? field.defaultValue}
                              isEdited={editedKeys.has(field.key)}
                              onChange={handleChange}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </main>
          );
        })()}
      </div>
    </div>
  );
};

// ─── SidebarContent ───────────────────────────────────────────────────────────

type AdminTab = "dashboard" | "content" | "seo" | "case-studies" | "jobs" | "banks" | "testimonials" | "clients" | "contacts" | "applications" | "tickets";

// Grouped nav structure mirroring the website
type SidebarGroup = {
  label: string;
  icon: LucideIcon;
  items: { section: string; label: string; icon: LucideIcon }[];
};

const SIDEBAR_GROUPS: SidebarGroup[] = [
  {
    label: "Home Page",
    icon: Home,
    items: [
      { section: "hero",     label: "Hero",                icon: Home },
      { section: "stats",    label: "Statistics",          icon: BarChart3 },
      { section: "about",    label: "About",               icon: Info },
      { section: "edges",    label: "Why We're Different", icon: Zap },
      { section: "values",   label: "Our Values",          icon: Sparkles },
      { section: "services", label: "Studios Grid",        icon: LayoutGrid },
      { section: "founder",  label: "Founder",             icon: User },
      { section: "google",   label: "Google Maps",         icon: MapPin },
      { section: "legal",    label: "Legal Info",          icon: ScrollText },
      { section: "contact",  label: "Contact Form",        icon: Mail },
    ],
  },
  {
    label: "Pages",
    icon: FileText,
    items: [
      { section: "studios",  label: "Studios Page",        icon: Palette },
      { section: "careers",  label: "Careers Page",        icon: Briefcase },
      { section: "tech",     label: "Tech Stack Page",     icon: Wrench },
    ],
  },
  {
    label: "Partnerships",
    icon: Handshake,
    items: [
      { section: "odoo",     label: "Odoo ERP",            icon: Boxes },
      { section: "yanolja",  label: "Yanolja Cloud",       icon: Building2 },
      { section: "zoho",     label: "Zoho",                icon: Workflow },
    ],
  },
  {
    label: "Global",
    icon: Globe,
    items: [
      { section: "nav",      label: "Navigation",          icon: Compass },
      { section: "footer",   label: "Footer",              icon: Link2 },
    ],
  },
];

const DATA_TABS: { id: AdminTab; label: string; icon: typeof BookOpen }[] = [
  { id: "clients",      label: "Client Logos",    icon: ImageIcon },
  { id: "testimonials", label: "Testimonials",    icon: Star },
  { id: "case-studies", label: "Case Studies",    icon: BookOpen },
  { id: "jobs",         label: "Job Listings",    icon: Briefcase },
  { id: "banks",        label: "Banks",           icon: Landmark },
  { id: "seo",          label: "SEO & Meta",      icon: Globe },
];

const INBOX_TABS: { id: AdminTab; label: string; icon: typeof BookOpen }[] = [
  { id: "tickets",      label: "Support Tickets", icon: LifeBuoy },
  { id: "contacts",     label: "Messages",        icon: Mail },
  { id: "applications", label: "Applications",    icon: MessageSquare },
];

function SidebarContent({
  adminTab, setAdminTab, activeSection, selectSection,
  hasEdits, saving, edited, handleSave, handleLogout,
}: {
  adminTab: AdminTab;
  setAdminTab: (t: AdminTab) => void;
  activeSection: string | null;
  selectSection: (s: string | null) => void;
  hasEdits: boolean;
  saving: boolean;
  edited: Record<string, string>;
  handleSave: () => void;
  handleLogout: () => void;
}) {
  const [openGroup, setOpenGroup] = useState<string | null>(null);

  const goToSection = (section: string) => {
    setAdminTab("content");
    selectSection(section);
    setOpenGroup(null);
  };

  const isContentSection = adminTab === "content" && activeSection !== null;
  const isContentOrSeo = adminTab === "content" || adminTab === "seo";

  return (
    <>
      <div className="p-5 border-b border-border shrink-0">
        <a href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-xs">Back to website</span>
        </a>
        <h1 className="font-display font-bold text-xl">
          <span className="text-gradient-gold">Content</span> Manager
        </h1>
        <p className="text-xs text-muted-foreground mt-1">Dubai in Cairo CMS</p>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">

        {/* Dashboard */}
        <button
          onClick={() => { setAdminTab("dashboard"); selectSection(null); }}
          className={cn(
            "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left",
            adminTab === "dashboard" ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
          )}
        >
          <LayoutDashboard className="w-4 h-4 shrink-0" />
          Dashboard
        </button>

        <div className="my-1.5 border-t border-border/50" />

        {/* Content groups — each opens as a side popover */}
        <div className="px-3 py-1">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Content</span>
        </div>
        {SIDEBAR_GROUPS.map((group) => {
          const GroupIcon = group.icon;
          const hasActive = adminTab === "content" && group.items.some((i) => i.section === activeSection);
          const isOpen = openGroup === group.label;
          return (
            <Popover
              key={group.label}
              open={isOpen}
              onOpenChange={(o) => setOpenGroup(o ? group.label : null)}
            >
              <PopoverTrigger asChild>
                <button
                  className={cn(
                    "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left",
                    hasActive
                      ? "bg-primary/10 text-primary font-semibold"
                      : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                  )}
                >
                  <GroupIcon className="w-4 h-4 shrink-0" />
                  <span className="flex-1 truncate">{group.label}</span>
                  <ChevronRight className="w-3.5 h-3.5 opacity-50 shrink-0" />
                </button>
              </PopoverTrigger>
              <PopoverContent
                side="right"
                align="start"
                sideOffset={8}
                className="w-60 p-1"
              >
                <div className="px-2 py-1.5 mb-0.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">{group.label}</span>
                </div>
                <div className="space-y-0.5">
                  {group.items.map((item) => {
                    const ItemIcon = item.icon;
                    const isActive = adminTab === "content" && activeSection === item.section;
                    return (
                      <button
                        key={item.section}
                        onClick={() => goToSection(item.section)}
                        className={cn(
                          "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-md text-sm transition-colors text-left",
                          isActive
                            ? "bg-primary/10 text-primary font-semibold"
                            : "text-foreground hover:bg-muted/60"
                        )}
                      >
                        <ItemIcon className="w-4 h-4 shrink-0 opacity-70" />
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </PopoverContent>
            </Popover>
          );
        })}

        <div className="my-1.5 border-t border-border/50" />

        {/* Data / Media panels */}
        <div className="px-3 py-1">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Media & Data</span>
        </div>
        {DATA_TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setAdminTab(id); selectSection(null); }}
            className={cn(
              "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left",
              adminTab === id ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </button>
        ))}

        <div className="my-1.5 border-t border-border/50" />

        {/* Inbox */}
        <div className="px-3 py-1">
          <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">Inbox</span>
        </div>
        {INBOX_TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => { setAdminTab(id); selectSection(null); }}
            className={cn(
              "w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors text-left",
              adminTab === id ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            )}
          >
            <Icon className="w-4 h-4 shrink-0" />
            {label}
          </button>
        ))}
      </div>

      <div className="p-4 border-t border-border space-y-2 shrink-0">
        {hasEdits && isContentOrSeo ? (
          <Button onClick={handleSave} disabled={saving} size="sm" className="w-full glow-gold font-display">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Save className="w-4 h-4 mr-1.5" />}
            Save {Object.keys(edited).length} Change{Object.keys(edited).length !== 1 ? "s" : ""}
          </Button>
        ) : isContentOrSeo ? (
          <div className="text-center text-xs text-muted-foreground py-1">No unsaved changes</div>
        ) : null}
        <Button variant="outline" size="sm" className="w-full" onClick={handleLogout}>
          <LogOut className="w-4 h-4 mr-1.5" /> Logout
        </Button>
        {isContentOrSeo && <p className="text-center text-[10px] text-muted-foreground">⌘S to save</p>}
      </div>
    </>
  );
}

// ─── SEOPanel ─────────────────────────────────────────────────────────────────

const SEO_PAGES = [
  { label: "Home", keys: ["seo_home_title", "seo_home_description", "seo_home_og_image"] },
  { label: "Studios", keys: ["seo_studios_title", "seo_studios_description"] },
  { label: "Tech Stack", keys: ["seo_tech_title", "seo_tech_description"] },
  { label: "Careers", keys: ["seo_careers_title", "seo_careers_description"] },
  { label: "Case Studies", keys: ["seo_cases_title", "seo_cases_description"] },
  { label: "Odoo Partner", keys: ["seo_odoo_title", "seo_odoo_description"] },
  { label: "Yanolja Partner", keys: ["seo_yanolja_title", "seo_yanolja_description"] },
  { label: "Zoho Partner", keys: ["seo_zoho_title", "seo_zoho_description"] },
  { label: "FAQ", keys: ["seo_faq_title", "seo_faq_description"] },
  { label: "Privacy Policy", keys: ["seo_privacy_title", "seo_privacy_description"] },
];

function SEOPanel({
  dbValues, edited, onChange, onSave, saving,
}: {
  dbValues: Record<string, string>;
  edited: Record<string, string>;
  onChange: (key: string, val: string) => void;
  onSave: () => void;
  saving: boolean;
}) {
  const val = (key: string) => edited[key] ?? dbValues[key] ?? "";
  const isEdited = (key: string) => key in edited;
  const hasEdits = Object.keys(edited).length > 0;

  const globalKeys = ["seo_global_og_image", "seo_ga4_id", "seo_gsc_verification"];
  const allSeoFields = contentRegistry.filter((f) => f.section === "seo");
  const fieldMap = Object.fromEntries(allSeoFields.map((f) => [f.key, f]));

  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-6 py-6 overflow-y-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="font-display font-bold text-lg flex items-center gap-2">
            <Globe className="w-5 h-5 text-primary" /> SEO & Meta Settings
          </h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Control page titles, descriptions, and social sharing for every route.
          </p>
        </div>
        {hasEdits && (
          <Button onClick={onSave} disabled={saving} size="sm" className="glow-gold font-display shrink-0">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Save className="w-4 h-4 mr-1.5" />}
            Save
          </Button>
        )}
      </div>

      {/* Global Settings */}
      <section className="rounded-xl border border-border bg-card overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-3 bg-muted/30 border-b border-border">
          <Globe className="w-4 h-4 text-primary" />
          <span className="text-sm font-display font-bold">Global Settings</span>
          <span className="text-[10px] text-muted-foreground ml-1">— applies site-wide unless overridden per page</span>
        </div>
        <div className="divide-y divide-border">
          {globalKeys.map((key) => {
            const field = fieldMap[key];
            if (!field) return null;
            return (
              <SEOFieldRow
                key={key}
                label={field.label}
                fieldKey={key}
                value={val(key)}
                isEdited={isEdited(key)}
                type={field.type === "upload" ? "upload" : key.includes("description") ? "textarea" : "text"}
                onChange={onChange}
              />
            );
          })}
        </div>
      </section>

      {/* Per-page meta */}
      <div className="space-y-4">
        <h3 className="text-xs font-semibold uppercase tracking-widest text-muted-foreground px-1">Per-Page Meta</h3>
        {SEO_PAGES.map(({ label, keys }) => {
          const pageEdited = keys.filter((k) => isEdited(k)).length;
          return (
            <section key={label} className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="flex items-center gap-3 px-5 py-3 bg-muted/20 border-b border-border">
                <span className="text-sm font-display font-semibold">{label}</span>
                {pageEdited > 0 && (
                  <span className="text-[9px] uppercase tracking-wider font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded ml-auto">
                    {pageEdited} unsaved
                  </span>
                )}
              </div>
              <div className="divide-y divide-border">
                {keys.map((key) => {
                  const field = fieldMap[key];
                  if (!field) return null;
                  const isTitle = key.includes("_title");
                  const isOg    = key.includes("_og_image");
                  return (
                    <SEOFieldRow
                      key={key}
                      label={isTitle ? "Meta Title" : isOg ? "OG Image" : "Meta Description"}
                      fieldKey={key}
                      value={val(key)}
                      isEdited={isEdited(key)}
                      type={isOg ? "upload" : isTitle ? "text" : "textarea"}
                      onChange={onChange}
                      hint={isTitle ? "Recommended: 50–60 characters" : isOg ? undefined : "Recommended: 150–160 characters"}
                      charCount={!isOg}
                    />
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>
    </main>
  );
}

function SEOFieldRow({
  label, fieldKey, value, isEdited, type, onChange, hint, charCount,
}: {
  label: string;
  fieldKey: string;
  value: string;
  isEdited: boolean;
  type: "text" | "textarea" | "upload";
  onChange: (key: string, val: string) => void;
  hint?: string;
  charCount?: boolean;
}) {
  const len = value.replace(/<[^>]+>/g, "").length;
  return (
    <div className={cn("px-5 py-3.5 transition-colors", isEdited && "bg-primary/[0.03]")}>
      <div className="flex items-center gap-2 mb-1.5">
        <label className="text-xs font-semibold text-foreground">{label}</label>
        {isEdited && (
          <span className="text-[9px] uppercase tracking-wider font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded ml-auto">
            unsaved
          </span>
        )}
        {charCount && !isEdited && (
          <span className={cn("text-[10px] ml-auto font-mono", len > (label === "Meta Title" ? 60 : 160) ? "text-destructive" : "text-muted-foreground")}>
            {len} chars
          </span>
        )}
      </div>
      {hint && <p className="text-[10px] text-muted-foreground mb-1.5">{hint}</p>}
      {type === "upload" ? (
        <ImageUploadField value={value} onChange={(v) => onChange(fieldKey, v)} fieldKey={fieldKey} />
      ) : type === "textarea" ? (
        <AutoResizeTextarea value={value} onChange={(v) => onChange(fieldKey, v)} />
      ) : (
        <AutoResizeTextarea value={value} onChange={(v) => onChange(fieldKey, v)} />
      )}
    </div>
  );
}

// ─── FieldRow ─────────────────────────────────────────────────────────────────

/** Renders a short snippet of `text` with `term` highlighted. */
function MatchSnippet({ text, term }: { text: string; term: string }) {
  if (!term || !text) return null;
  const idx = text.toLowerCase().indexOf(term.toLowerCase());
  if (idx === -1) return null;
  const start  = Math.max(0, idx - 30);
  const end    = Math.min(text.length, idx + term.length + 40);
  const before = (start > 0 ? "…" : "") + text.slice(start, idx);
  const match  = text.slice(idx, idx + term.length);
  const after  = text.slice(idx + term.length, end) + (end < text.length ? "…" : "");
  return (
    <p className="text-[11px] text-muted-foreground mt-1 mb-1.5 leading-relaxed">
      {before}<mark className="bg-primary/20 text-primary font-semibold rounded px-0.5">{match}</mark>{after}
    </p>
  );
}

function FieldRow({
  field, value, isEdited, onChange, indent = false, highlight = "",
}: {
  field: ContentField;
  value: string;
  isEdited: boolean;
  onChange: (key: string, val: string) => void;
  indent?: boolean;
  highlight?: string;
}) {
  const type = detectFieldType(field.key);
  const { label: typeLabel, icon: TypeIcon, color: typeColor } = fieldTypeConfig[type];

  const showSnippet = highlight &&
    value.toLowerCase().includes(highlight.toLowerCase()) &&
    !field.label.toLowerCase().includes(highlight.toLowerCase());

  return (
    <div className={cn("py-3.5 transition-colors", indent ? "px-6" : "px-5", isEdited && "bg-primary/[0.03]")}>
      <div className="flex items-center gap-2 mb-1.5">
        <label className="text-xs font-semibold text-foreground">{field.label}</label>
        {field.type === "upload" ? (
          <span className="inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded text-primary bg-primary/10">
            <ImageIcon className="w-2.5 h-2.5" /> Image
          </span>
        ) : (
          <span className={cn("inline-flex items-center gap-1 text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded", typeColor)}>
            <TypeIcon className="w-2.5 h-2.5" />
            {typeLabel}
          </span>
        )}
        {isEdited && (
          <span className="text-[9px] uppercase tracking-wider font-bold text-primary bg-primary/10 px-1.5 py-0.5 rounded ml-auto">
            unsaved
          </span>
        )}
      </div>
      {showSnippet && <MatchSnippet text={value} term={highlight} />}
      {field.type === "upload" ? (
        <ImageUploadField value={value} onChange={(val) => onChange(field.key, val)} fieldKey={field.key} />
      ) : type === "body" ? (
        <RichTextEditor value={value} onChange={(val) => onChange(field.key, val)} minHeight={80} />
      ) : (
        <AutoResizeTextarea value={value} onChange={(val) => onChange(field.key, val)} />
      )}
      {field.key.includes("og_image") && (
        <div className="mt-2 flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-2">
          <Info className="w-3.5 h-3.5 text-amber-400 mt-0.5 shrink-0" />
          <p className="text-[10px] text-amber-400/90 leading-relaxed">
            WhatsApp, Facebook and other apps read this image from the published pages. A new banner appears there the next time the website is published.
          </p>
        </div>
      )}
    </div>
  );
}

// ─── ImageUploadField ─────────────────────────────────────────────────────────

function ImageUploadField({ value, onChange, fieldKey }: { value: string; onChange: (v: string) => void; fieldKey?: string }) {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate type
    const allowed = ["image/svg+xml", "image/png", "image/x-icon", "image/jpeg", "image/webp"];
    if (!allowed.includes(file.type)) {
      toast({ title: "Unsupported file type", description: "Please upload an SVG, PNG, JPEG, WebP, or ICO file.", variant: "destructive" });
      return;
    }
    // Max 2 MB
    if (file.size > 2 * 1024 * 1024) {
      toast({ title: "File too large", description: "Max size is 2 MB.", variant: "destructive" });
      return;
    }

    setUploading(true);
    const ext = file.name.split(".").pop() ?? "png";
    // Use the field key as a folder hint so uploads are organized in storage
    const folder = fieldKey ? fieldKey.replace(/_url$/, "").replace(/_/g, "-") : "uploads";
    const path = `${folder}/${Date.now()}.${ext}`;

    const { error } = await supabase.storage.from("assets").upload(path, file, { upsert: true });
    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage.from("assets").getPublicUrl(path);
    onChange(urlData.publicUrl);
    toast({ title: "Image uploaded!", description: "Save to apply the change to the site." });
    setUploading(false);
    // Reset so same file can be re-selected
    e.target.value = "";
  };

  const isExternal = value.startsWith("http");
  const previewSrc = value || "/favicon.svg";

  return (
    <div className="flex items-center gap-3">
      {/* Preview box */}
      <div className="w-12 h-12 rounded-lg border border-border bg-background flex items-center justify-center shrink-0 overflow-hidden">
        {value ? (
          <img
            src={previewSrc}
            alt="favicon preview"
            className="w-8 h-8 object-contain"
            onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
          />
        ) : (
          <ImageIcon className="w-5 h-5 text-muted-foreground" />
        )}
      </div>

      <div className="flex-1 min-w-0 space-y-1.5">
        {/* URL display (read-only, still editable manually) */}
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/favicon.svg or https://..."
          className="w-full rounded-md border border-input bg-background px-3 py-1.5 text-xs font-mono text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />

        {/* Upload button */}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary/10 hover:bg-primary/20 text-primary text-xs font-semibold transition-colors disabled:opacity-50"
        >
          {uploading
            ? <Loader2 className="w-3 h-3 animate-spin" />
            : <Upload className="w-3 h-3" />}
          {uploading ? "Uploading…" : "Upload image"}
        </button>
        {isExternal && (
          <p className="text-[10px] text-muted-foreground">Hosted at: {value.slice(0, 60)}{value.length > 60 ? "…" : ""}</p>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/svg+xml,image/png,image/x-icon,image/jpeg,image/webp"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}

// ─── AutoResizeTextarea ───────────────────────────────────────────────────────

function AutoResizeTextarea({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const ref = useRef<HTMLTextAreaElement>(null);

  const resize = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.max(36, el.scrollHeight) + "px";
  }, []);

  useEffect(() => { resize(); }, [value, resize]);

  return (
    <textarea
      ref={ref}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      onInput={resize}
      className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none overflow-hidden"
      rows={1}
    />
  );
}

// ─── Sortable row helpers ─────────────────────────────────────────────────────

function SortableCSRow({ cs, onEdit, onToggle, onDelete }: {
  cs: CS;
  onEdit: (cs: CS) => void;
  onToggle: (id: string, field: "published" | "featured", val: boolean) => void;
  onDelete: (id: string, name: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: cs.id });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("rounded-xl border border-border bg-card p-4 flex items-center gap-3", isDragging && "opacity-50 shadow-lg")}>
      <button {...attributes} {...listeners} className="text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing shrink-0">
        <GripVertical className="w-4 h-4" />
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-display font-semibold text-sm text-foreground truncate">{cs.client_name || "Untitled"}</span>
          {cs.featured && <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-semibold">Featured</span>}
          {!cs.published && <span className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-semibold">Draft</span>}
        </div>
        <p className="text-xs text-muted-foreground mt-0.5 truncate">{cs.industry}{cs.tagline ? ` · ${cs.tagline}` : ""}</p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button onClick={() => onToggle(cs.id, "featured", !cs.featured)} title={cs.featured ? "Unfeature" : "Feature on homepage"}
          className={cn("w-7 h-7 rounded-md flex items-center justify-center transition-colors", cs.featured ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted")}>
          <Star className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => onToggle(cs.id, "published", !cs.published)} title={cs.published ? "Unpublish" : "Publish"}
          className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          {cs.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        </button>
        <button onClick={() => onEdit(cs)} className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => onDelete(cs.id, cs.client_name)} className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ─── CaseStudiesPanel ─────────────────────────────────────────────────────────

type CS = {
  id: string; slug: string; client_name: string; industry: string;
  tagline: string; challenge: string; solution: string; results: string;
  metric_1_value: string; metric_1_label: string;
  metric_2_value: string; metric_2_label: string;
  metric_3_value: string; metric_3_label: string;
  tags: string[]; featured: boolean; published: boolean; sort_order: number;
};

const EMPTY_CS: Omit<CS, "id"> = {
  slug: "", client_name: "", industry: "", tagline: "",
  challenge: "", solution: "", results: "",
  metric_1_value: "", metric_1_label: "",
  metric_2_value: "", metric_2_label: "",
  metric_3_value: "", metric_3_label: "",
  tags: [], featured: false, published: true, sort_order: 0,
};

function CaseStudiesPanel({ logActivity }: { logActivity: (action: string, entityType: string, label: string) => void }) {
  const { toast } = useToast();
  const [list, setList]       = useState<CS[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<CS> | null>(null);
  const [saving, setSaving]   = useState(false);
  const [isNew, setIsNew]     = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const load = async () => {
    const { data } = await supabase.from("case_studies").select("*").order("sort_order");
    if (data) setList(data as CS[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing({ ...EMPTY_CS }); setIsNew(true); };
  const openEdit = (cs: CS) => { setEditing({ ...cs }); setIsNew(false); };
  const closeForm = () => { setEditing(null); setIsNew(false); };

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);

    const tagsArr = typeof editing.tags === "string"
      ? (editing.tags as string).split(",").map((t: string) => t.trim()).filter(Boolean)
      : editing.tags ?? [];

    const payload = { ...editing, tags: tagsArr };

    if (isNew) {
      if (!payload.slug) {
        payload.slug = (payload.client_name || "case-study")
          .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      }
      const { error } = await supabase.from("case_studies").insert(payload as TablesInsert<"case_studies">);
      if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
      else { toast({ title: "Case study created!" }); logActivity("created", "case_study", payload.client_name || "New Case Study"); closeForm(); load(); }
    } else {
      const { error } = await supabase.from("case_studies").update(payload).eq("id", editing.id!);
      if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
      else { toast({ title: "Saved!" }); logActivity("updated", "case_study", payload.client_name || "Case Study"); closeForm(); load(); }
    }
    setSaving(false);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = list.findIndex((cs) => cs.id === active.id);
    const newIdx = list.findIndex((cs) => cs.id === over.id);
    const reordered = arrayMove(list, oldIdx, newIdx);
    setList(reordered);
    await Promise.all(reordered.map((cs, i) =>
      supabase.from("case_studies").update({ sort_order: i }).eq("id", cs.id)
    ));
  };

  const toggleField = async (id: string, field: "published" | "featured", val: boolean) => {
    await supabase.from("case_studies").update({ [field]: val }).eq("id", id);
    setList((prev) => prev.map((cs) => cs.id === id ? { ...cs, [field]: val } : cs));
    const cs = list.find((cs) => cs.id === id);
    logActivity(val ? field === "featured" ? "featured" : "published" : field === "featured" ? "unfeatured" : "unpublished", "case_study", cs?.client_name ?? "Case Study");
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    await supabase.from("case_studies").delete().eq("id", id);
    setList((prev) => prev.filter((cs) => cs.id !== id));
    logActivity("deleted", "case_study", name);
    toast({ title: "Deleted" });
  };

  const set = (key: string, val: string | boolean | number) =>
    setEditing((prev) => prev ? { ...prev, [key]: val } : prev);

  if (loading) return (
    <div className="flex-1 flex items-center justify-center py-20">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  );

  if (editing) return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-6 py-6">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={closeForm} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h2 className="font-display font-bold text-lg">{isNew ? "New Case Study" : `Edit — ${editing.client_name}`}</h2>
      </div>

      <div className="space-y-5">
        {/* Identity */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Identity</p>
          <Field label="Client Name *" value={editing.client_name || ""} onChange={(v) => set("client_name", v)} />
          <Field label="Industry" value={editing.industry || ""} onChange={(v) => set("industry", v)} placeholder="e.g. Pharma, FMCG, eCommerce" />
          <Field label="Tagline (one-line summary for cards)" value={editing.tagline || ""} onChange={(v) => set("tagline", v)} />
          <Field label="URL Slug" value={editing.slug || ""} onChange={(v) => set("slug", v)} placeholder="auto-generated if empty" />
          <Field label="Tags (comma-separated)" value={Array.isArray(editing.tags) ? editing.tags.join(", ") : (editing.tags || "")} onChange={(v) => set("tags", v)} placeholder="Social Media, eCommerce, Branding" />
        </div>

        {/* Metrics */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Key Metrics (shown on cards)</p>
          {[1, 2, 3].map((n) => (
            <div key={n} className="grid grid-cols-2 gap-3">
              <Field label={`Metric ${n} — Value`} value={(editing[`metric_${n}_value` as keyof CS] as string) || ""} onChange={(v) => set(`metric_${n}_value`, v)} placeholder="+127%" />
              <Field label={`Metric ${n} — Label`} value={(editing[`metric_${n}_label` as keyof CS] as string) || ""} onChange={(v) => set(`metric_${n}_label`, v)} placeholder="Revenue Growth" />
            </div>
          ))}
        </div>

        {/* Narrative */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Case Study Narrative</p>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">The Challenge</label>
            <RichTextEditor value={editing.challenge || ""} onChange={(v) => set("challenge", v)} placeholder="Describe the client's challenge..." />
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">Our Approach / Solution</label>
            <RichTextEditor value={editing.solution || ""} onChange={(v) => set("solution", v)} placeholder="Describe your approach..." />
          </div>
          <div>
            <label className="block text-xs font-semibold text-foreground mb-1.5">The Results</label>
            <RichTextEditor value={editing.results || ""} onChange={(v) => set("results", v)} placeholder="What results were achieved?" />
          </div>
        </div>

        {/* Settings */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Settings</p>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={!!editing.published} onChange={(e) => set("published", e.target.checked)} className="w-4 h-4 accent-primary" />
            <span className="text-sm">Published (visible on site)</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={!!editing.featured} onChange={(e) => set("featured", e.target.checked)} className="w-4 h-4 accent-primary" />
            <span className="text-sm">Featured on homepage</span>
          </label>
          <Field label="Sort Order (lower = first)" value={String(editing.sort_order ?? 0)} onChange={(v) => set("sort_order", parseInt(v) || 0)} placeholder="0" />
        </div>

        <div className="flex gap-3">
          <Button onClick={handleSave} disabled={saving} className="glow-gold font-display">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Save className="w-4 h-4 mr-1.5" />}
            {isNew ? "Create Case Study" : "Save Changes"}
          </Button>
          <Button variant="outline" onClick={closeForm}>Cancel</Button>
        </div>
      </div>
    </main>
  );

  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-bold text-lg">Case Studies</h2>
          <p className="text-xs text-muted-foreground mt-0.5">{list.length} total · {list.filter(c => c.featured).length} featured · drag to reorder</p>
        </div>
        <Button onClick={openNew} size="sm" className="glow-gold font-display">
          <Plus className="w-4 h-4 mr-1.5" /> New Case Study
        </Button>
      </div>

      {list.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border rounded-xl">
          <BookOpen className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-40" />
          <p className="text-sm text-muted-foreground mb-4">No case studies yet.</p>
          <Button onClick={openNew} size="sm" variant="outline">
            <Plus className="w-4 h-4 mr-1.5" /> Add your first case study
          </Button>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={list.map((cs) => cs.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {list.map((cs) => (
                <SortableCSRow key={cs.id} cs={cs} onEdit={openEdit} onToggle={toggleField} onDelete={handleDelete} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </main>
  );
}

// ─── Sortable Job / Bank rows ─────────────────────────────────────────────────

function SortableJobRow({ job, onEdit, onToggle, onDelete }: {
  job: Job;
  onEdit: (j: Job) => void;
  onToggle: (id: string, val: boolean) => void;
  onDelete: (id: string, title: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: job.id });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("rounded-xl border border-border bg-card p-4 flex items-center gap-3", isDragging && "opacity-50 shadow-lg")}>
      <button {...attributes} {...listeners} className="text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing shrink-0">
        <GripVertical className="w-4 h-4" />
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-display font-semibold text-sm text-foreground truncate">{job.title || "Untitled"}</span>
          {job.experience && <span className="text-[10px] bg-secondary text-secondary-foreground px-1.5 py-0.5 rounded font-semibold">{job.experience}</span>}
          {!job.published && <span className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-semibold">Draft</span>}
        </div>
        {job.notes && <p className="text-xs text-muted-foreground mt-0.5 truncate">{job.notes}</p>}
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button onClick={() => onToggle(job.id, !job.published)} title={job.published ? "Unpublish" : "Publish"}
          className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          {job.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        </button>
        <button onClick={() => onEdit(job)} className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => onDelete(job.id, job.title)} className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ─── JobsPanel ────────────────────────────────────────────────────────────────

type Job = {
  id: string; title: string; role_overview: string; responsibilities: string;
  requirements: string; notes: string; experience: string;
  sort_order: number; published: boolean;
};

const EMPTY_JOB: Omit<Job, "id"> = {
  title: "", role_overview: "", responsibilities: "", requirements: "",
  notes: "", experience: "", sort_order: 0, published: true,
};

function JobsPanel({ logActivity }: { logActivity: (action: string, entityType: string, label: string) => void }) {
  const { toast } = useToast();
  const [list, setList]       = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Job> | null>(null);
  const [saving, setSaving]   = useState(false);
  const [isNew, setIsNew]     = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const load = async () => {
    const { data } = await supabase.from("job_listings").select("*").order("sort_order");
    if (data) setList(data as Job[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew  = () => { setEditing({ ...EMPTY_JOB }); setIsNew(true); };
  const openEdit = (job: Job) => { setEditing({ ...job }); setIsNew(false); };
  const closeForm = () => { setEditing(null); setIsNew(false); };

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    const payload = { ...editing };
    if (isNew) {
      const { error } = await supabase.from("job_listings").insert(payload as TablesInsert<"job_listings">);
      if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
      else { toast({ title: "Job listing created!" }); logActivity("created", "job", payload.title || "New Job"); closeForm(); load(); }
    } else {
      const { error } = await supabase.from("job_listings").update(payload).eq("id", editing.id!);
      if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
      else { toast({ title: "Saved!" }); logActivity("updated", "job", payload.title || "Job"); closeForm(); load(); }
    }
    setSaving(false);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = list.findIndex((j) => j.id === active.id);
    const newIdx = list.findIndex((j) => j.id === over.id);
    const reordered = arrayMove(list, oldIdx, newIdx);
    setList(reordered);
    await Promise.all(reordered.map((j, i) =>
      supabase.from("job_listings").update({ sort_order: i }).eq("id", j.id)
    ));
  };

  const togglePublished = async (id: string, val: boolean) => {
    await supabase.from("job_listings").update({ published: val }).eq("id", id);
    setList((prev) => prev.map((j) => j.id === id ? { ...j, published: val } : j));
    const j = list.find((j) => j.id === id);
    logActivity(val ? "published" : "unpublished", "job", j?.title ?? "Job");
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    await supabase.from("job_listings").delete().eq("id", id);
    setList((prev) => prev.filter((j) => j.id !== id));
    logActivity("deleted", "job", title);
    toast({ title: "Deleted" });
  };

  const set = (key: string, val: string | boolean | number) =>
    setEditing((prev) => prev ? { ...prev, [key]: val } : prev);

  if (loading) return (
    <div className="flex-1 flex items-center justify-center py-20">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  );

  if (editing) return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-6 py-6">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={closeForm} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h2 className="font-display font-bold text-lg">
          {isNew ? "New Job Listing" : `Edit — ${editing.title}`}
        </h2>
      </div>

      <div className="space-y-5">
        {/* Position Details */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Position Details</p>
          <Field
            label="Job Title *"
            value={editing.title || ""}
            onChange={(v) => set("title", v)}
            placeholder="e.g. AI-Focused Senior Graphic Designer"
          />
          <Field
            label="Experience Required"
            value={editing.experience || ""}
            onChange={(v) => set("experience", v)}
            placeholder="e.g. 5+ Years"
          />
          <Field
            label="Special Notes (optional)"
            value={editing.notes || ""}
            onChange={(v) => set("notes", v)}
            placeholder="e.g. English Fluency Required"
          />
        </div>

        {/* Role Content */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Role Content</p>
          <Field
            label="Role Overview"
            value={editing.role_overview || ""}
            onChange={(v) => set("role_overview", v)}
            long
            placeholder="Brief 1–2 sentence description of the role and its purpose."
          />
          <Field
            label="Key Responsibilities (one per line)"
            value={editing.responsibilities || ""}
            onChange={(v) => set("responsibilities", v)}
            long
            placeholder={"Develop high-end visual concepts\nUse AI tools to accelerate production\nCollaborate with marketing teams"}
          />
          <Field
            label="Requirements (one per line)"
            value={editing.requirements || ""}
            onChange={(v) => set("requirements", v)}
            long
            placeholder={"5+ years of professional experience\nStrong portfolio showcasing your work\nProficiency in relevant tools"}
          />
        </div>

        {/* Settings */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Settings</p>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={!!editing.published}
              onChange={(e) => set("published", e.target.checked)}
              className="w-4 h-4 accent-primary"
            />
            <span className="text-sm">Published (visible on /careers page)</span>
          </label>
          <Field
            label="Sort Order (lower number = appears first)"
            value={String(editing.sort_order ?? 0)}
            onChange={(v) => set("sort_order", parseInt(v) || 0)}
            placeholder="0"
          />
        </div>

        <div className="flex gap-3">
          <Button onClick={handleSave} disabled={saving} className="glow-gold font-display">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Save className="w-4 h-4 mr-1.5" />}
            {isNew ? "Create Job Listing" : "Save Changes"}
          </Button>
          <Button variant="outline" onClick={closeForm}>Cancel</Button>
        </div>
      </div>
    </main>
  );

  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-bold text-lg">Job Listings</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {list.length} total · {list.filter((j) => j.published).length} published · drag to reorder
          </p>
        </div>
        <Button onClick={openNew} size="sm" className="glow-gold font-display">
          <Plus className="w-4 h-4 mr-1.5" /> New Job
        </Button>
      </div>

      {list.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border rounded-xl">
          <Briefcase className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-40" />
          <p className="text-sm text-muted-foreground mb-4">No job listings yet.</p>
          <Button onClick={openNew} size="sm" variant="outline">
            <Plus className="w-4 h-4 mr-1.5" /> Add your first job
          </Button>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={list.map((j) => j.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {list.map((job) => (
                <SortableJobRow key={job.id} job={job} onEdit={openEdit} onToggle={togglePublished} onDelete={handleDelete} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </main>
  );
}

// ─── SortableBankRow ──────────────────────────────────────────────────────────

function SortableBankRow({ bank, onEdit, onToggle, onDelete }: {
  bank: BankAccount;
  onEdit: (b: BankAccount) => void;
  onToggle: (id: string, val: boolean) => void;
  onDelete: (id: string, title: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: bank.id });
  return (
    <div ref={setNodeRef} style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("rounded-xl border border-border bg-card p-4 flex items-center gap-3", isDragging && "opacity-50 shadow-lg")}>
      <button {...attributes} {...listeners} className="text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing shrink-0">
        <GripVertical className="w-4 h-4" />
      </button>
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-display font-semibold text-sm text-foreground truncate">{bank.title || "Untitled"}</span>
          {bank.abbr && <span className="text-[10px] bg-primary/10 text-primary px-1.5 py-0.5 rounded font-semibold">{bank.abbr}</span>}
          {bank.currencies && <span className="text-[10px] bg-secondary text-secondary-foreground px-1.5 py-0.5 rounded font-semibold">{bank.currencies}</span>}
          {!bank.published && <span className="text-[10px] bg-muted text-muted-foreground px-1.5 py-0.5 rounded font-semibold">Draft</span>}
        </div>
        {bank.branch && <p className="text-xs text-muted-foreground mt-0.5 truncate">{bank.branch}</p>}
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button onClick={() => onToggle(bank.id, !bank.published)} title={bank.published ? "Unpublish" : "Publish"}
          className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          {bank.published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        </button>
        <button onClick={() => onEdit(bank)} className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button onClick={() => onDelete(bank.id, bank.title)} className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors">
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

// ─── BanksPanel ───────────────────────────────────────────────────────────────

type BankAccount = {
  id: string; title: string; abbr: string; branch: string;
  account_number: string; iban: string; currencies: string;
  sort_order: number; published: boolean;
};

const EMPTY_BANK: Omit<BankAccount, "id"> = {
  title: "", abbr: "", branch: "",
  account_number: "", iban: "", currencies: "",
  sort_order: 0, published: true,
};

function BanksPanel({ logActivity }: { logActivity: (action: string, entityType: string, label: string) => void }) {
  const { toast } = useToast();
  const [list, setList]       = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<BankAccount> | null>(null);
  const [saving, setSaving]   = useState(false);
  const [isNew, setIsNew]     = useState(false);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const load = async () => {
    const { data } = await supabase.from("bank_accounts").select("*").order("sort_order");
    if (data) setList(data as BankAccount[]);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew   = () => { setEditing({ ...EMPTY_BANK }); setIsNew(true); };
  const openEdit  = (bank: BankAccount) => { setEditing({ ...bank }); setIsNew(false); };
  const closeForm = () => { setEditing(null); setIsNew(false); };

  const handleSave = async () => {
    if (!editing) return;
    setSaving(true);
    const payload = { ...editing };
    if (isNew) {
      const { error } = await supabase.from("bank_accounts").insert(payload);
      if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
      else { toast({ title: "Bank account created!" }); logActivity("created", "bank", payload.title || "New Bank"); closeForm(); load(); }
    } else {
      const { error } = await supabase.from("bank_accounts").update(payload).eq("id", editing.id!);
      if (error) toast({ title: "Error", description: error.message, variant: "destructive" });
      else { toast({ title: "Saved!" }); logActivity("updated", "bank", payload.title || "Bank"); closeForm(); load(); }
    }
    setSaving(false);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = list.findIndex((b) => b.id === active.id);
    const newIdx = list.findIndex((b) => b.id === over.id);
    const reordered = arrayMove(list, oldIdx, newIdx);
    setList(reordered);
    await Promise.all(reordered.map((b, i) =>
      supabase.from("bank_accounts").update({ sort_order: i }).eq("id", b.id)
    ));
  };

  const togglePublished = async (id: string, val: boolean) => {
    await supabase.from("bank_accounts").update({ published: val }).eq("id", id);
    setList((prev) => prev.map((b) => b.id === id ? { ...b, published: val } : b));
    const b = list.find((b) => b.id === id);
    logActivity(val ? "published" : "unpublished", "bank", b?.title ?? "Bank");
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Delete "${title}"? This cannot be undone.`)) return;
    await supabase.from("bank_accounts").delete().eq("id", id);
    setList((prev) => prev.filter((b) => b.id !== id));
    logActivity("deleted", "bank", title);
    toast({ title: "Deleted" });
  };

  const set = (key: string, val: string | boolean | number) =>
    setEditing((prev) => prev ? { ...prev, [key]: val } : prev);

  if (loading) return (
    <div className="flex-1 flex items-center justify-center py-20">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
    </div>
  );

  if (editing) return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-6 py-6">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={closeForm} className="text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h2 className="font-display font-bold text-lg">
          {isNew ? "New Bank Account" : `Edit — ${editing.title}`}
        </h2>
      </div>

      <div className="space-y-5">
        {/* Bank Identity */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Bank Identity</p>
          <Field
            label="Bank Full Name *"
            value={editing.title || ""}
            onChange={(v) => set("title", v)}
            placeholder="e.g. Arab African International Bank"
          />
          <Field
            label="Abbreviation"
            value={editing.abbr || ""}
            onChange={(v) => set("abbr", v)}
            placeholder="e.g. AAIB"
          />
          <Field
            label="Branch Name"
            value={editing.branch || ""}
            onChange={(v) => set("branch", v)}
            placeholder="e.g. Arkan Plaza Branch — Sheikh Zayed"
          />
        </div>

        {/* Account Details */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-4">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Account Details</p>
          <Field
            label="Account Number"
            value={editing.account_number || ""}
            onChange={(v) => set("account_number", v)}
            placeholder="e.g. 1144817810010201"
          />
          <Field
            label="IBAN"
            value={editing.iban || ""}
            onChange={(v) => set("iban", v)}
            placeholder="e.g. EG730057028001144817810010201"
          />
          <Field
            label="Currencies (comma-separated)"
            value={editing.currencies || ""}
            onChange={(v) => set("currencies", v)}
            placeholder="e.g. USD,EGP"
          />
        </div>

        {/* Settings */}
        <div className="rounded-xl border border-border bg-card p-5 space-y-3">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">Settings</p>
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={!!editing.published}
              onChange={(e) => set("published", e.target.checked)}
              className="w-4 h-4 accent-primary"
            />
            <span className="text-sm">Published (visible on homepage)</span>
          </label>
          <Field
            label="Sort Order (lower number = appears first)"
            value={String(editing.sort_order ?? 0)}
            onChange={(v) => set("sort_order", parseInt(v) || 0)}
            placeholder="0"
          />
        </div>

        <div className="flex gap-3">
          <Button onClick={handleSave} disabled={saving} className="glow-gold font-display">
            {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1.5" /> : <Save className="w-4 h-4 mr-1.5" />}
            {isNew ? "Create Bank Account" : "Save Changes"}
          </Button>
          <Button variant="outline" onClick={closeForm}>Cancel</Button>
        </div>
      </div>
    </main>
  );

  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-4 md:px-6 py-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="font-display font-bold text-lg">Bank Accounts</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            {list.length} total · {list.filter((b) => b.published).length} published · drag to reorder
          </p>
        </div>
        <Button onClick={openNew} size="sm" className="glow-gold font-display">
          <Plus className="w-4 h-4 mr-1.5" /> New Bank
        </Button>
      </div>

      {list.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border rounded-xl">
          <Landmark className="w-10 h-10 mx-auto mb-3 text-muted-foreground opacity-40" />
          <p className="text-sm text-muted-foreground mb-4">No bank accounts yet.</p>
          <Button onClick={openNew} size="sm" variant="outline">
            <Plus className="w-4 h-4 mr-1.5" /> Add your first bank
          </Button>
        </div>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={list.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            <div className="space-y-3">
              {list.map((bank) => (
                <SortableBankRow key={bank.id} bank={bank} onEdit={openEdit} onToggle={togglePublished} onDelete={handleDelete} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
    </main>
  );
}

// ─── ClientsLogoPanel ─────────────────────────────────────────────────────────

const CLIENT_SLOTS = Array.from({ length: 24 }, (_, i) => i + 1);

function parseOrder(raw: string): number[] {
  const parsed = raw
    ? raw.split(",").map((s) => parseInt(s, 10)).filter((n) => Number.isFinite(n) && n >= 1 && n <= 24)
    : [];
  const seen = new Set(parsed);
  for (let i = 1; i <= 24; i++) if (!seen.has(i)) parsed.push(i);
  return parsed.slice(0, 24);
}

function ClientsLogoPanel({
  edited, dbValues, onChange,
}: {
  edited: Record<string, string>;
  dbValues: Record<string, string>;
  onChange: (key: string, val: string) => void;
}) {
  const val = (key: string) => edited[key] ?? dbValues[key] ?? "";
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const [order, setOrder] = useState<number[]>(() => parseOrder(val("clients_order")));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const oldIndex = order.indexOf(Number(active.id));
    const newIndex = order.indexOf(Number(over.id));
    if (oldIndex === -1 || newIndex === -1) return;

    const newOrder = arrayMove(order, oldIndex, newIndex);
    setOrder(newOrder);
    onChange("clients_order", newOrder.join(","));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={order} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {order.map((n) => (
            <SortableLogoRow key={n} n={n} val={val} onChange={onChange} />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

// ─── NavOrderPanel ────────────────────────────────────────────────────────────
// Drag-and-drop ordering of the top-level navbar items.
// The order is stored in CMS key `nav_top_order` as a comma-separated string
// of item ids. The Navbar component reads this and renders accordingly.

const NAV_TOP_DEFAULTS: { id: string; labelKey: string; defaultLabel: string }[] = [
  { id: "home",         labelKey: "nav_link_home",         defaultLabel: "Home" },
  { id: "services",     labelKey: "nav_link_services",     defaultLabel: "Services" },
  { id: "work",         labelKey: "nav_link_cases",        defaultLabel: "Case Studies" },
  { id: "partnerships", labelKey: "nav_link_partnerships", defaultLabel: "Partnerships" },
  { id: "company",      labelKey: "nav_link_company",      defaultLabel: "Company" },
];

function NavOrderPanel({
  edited, dbValues, onChange,
}: {
  edited: Record<string, string>;
  dbValues: Record<string, string>;
  onChange: (key: string, val: string) => void;
}) {
  const val = (key: string) => edited[key] ?? dbValues[key] ?? "";
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const fallbackOrder = NAV_TOP_DEFAULTS.map((n) => n.id);
  const parse = (raw: string) => {
    const ids = raw.split(",").map((s) => s.trim()).filter(Boolean);
    const out: string[] = [];
    ids.forEach((id) => { if (fallbackOrder.includes(id) && !out.includes(id)) out.push(id); });
    fallbackOrder.forEach((id) => { if (!out.includes(id)) out.push(id); });
    return out;
  };

  const [order, setOrder] = useState<string[]>(() => parse(val("nav_top_order") || fallbackOrder.join(",")));

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = order.indexOf(String(active.id));
    const newIndex = order.indexOf(String(over.id));
    if (oldIndex === -1 || newIndex === -1) return;
    const newOrder = arrayMove(order, oldIndex, newIndex);
    setOrder(newOrder);
    onChange("nav_top_order", newOrder.join(","));
  };

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={order} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {order.map((id) => {
            const def = NAV_TOP_DEFAULTS.find((d) => d.id === id);
            if (!def) return null;
            const label = val(def.labelKey) || def.defaultLabel;
            return <SortableNavRow key={id} id={id} label={label} />;
          })}
        </div>
      </SortableContext>
    </DndContext>
  );
}

function SortableNavRow({ id, label }: { id: string; label: string }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-center gap-3 rounded-lg border border-border bg-background/50 px-3 py-2.5",
        isDragging && "shadow-lg border-primary/40",
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        aria-label={`Drag ${label}`}
        className="text-muted-foreground hover:text-foreground cursor-grab active:cursor-grabbing touch-none"
      >
        <GripVertical className="w-4 h-4" />
      </button>
      <span className="text-sm font-medium text-foreground flex-1 truncate">{label}</span>
      <span className="text-[10px] uppercase tracking-widest text-muted-foreground/60 shrink-0">{id}</span>
    </div>
  );
}

function SortableLogoRow({
  n, val, onChange,
}: {
  n: number;
  val: (key: string) => string;
  onChange: (key: string, v: string) => void;
}) {
  const nameKey = `client_logo_${n}_name`;
  const urlKey  = `client_logo_${n}_url`;
  const showKey = `client_logo_${n}_enabled`;
  const name = val(nameKey);
  const url  = val(urlKey);
  const show = val(showKey) !== "false";

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: n });
  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : undefined,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        "flex items-start gap-3 rounded-lg border border-border bg-background px-3 py-2.5",
        isDragging
          ? "shadow-xl ring-2 ring-primary/40 scale-[1.01] cursor-grabbing"
          : "hover:border-border/80"
      )}
    >
      {/* Drag handle */}
      <button
        {...attributes}
        {...listeners}
        className="cursor-grab active:cursor-grabbing text-muted-foreground hover:text-foreground shrink-0 touch-none mt-1"
        title="Drag to reorder"
      >
        <GripVertical className="w-4 h-4" />
      </button>

      {/* Right side: two rows */}
      <div className="flex-1 min-w-0 flex flex-col gap-1.5">
        {/* Row 1: toggle + preview + name */}
        <div className="flex items-center gap-2">
          {/* Show toggle */}
          <button
            onClick={() => onChange(showKey, show ? "false" : "true")}
            className={cn(
              "w-5 h-5 rounded flex items-center justify-center shrink-0 transition-colors border",
              show
                ? "bg-green-500/10 border-green-500/30 text-green-500"
                : "bg-muted border-border text-muted-foreground"
            )}
            title={show ? "Hide from marquee" : "Show in marquee"}
          >
            {show ? <Check className="w-3 h-3" /> : null}
          </button>

          {/* Logo preview */}
          <div className="w-7 h-7 rounded border border-border bg-muted flex items-center justify-center shrink-0 overflow-hidden">
            {url ? (
              <img src={url} alt={name} className="w-5 h-5 object-contain"
                onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }} />
            ) : (
              <ImageIcon className="w-3 h-3 text-muted-foreground" />
            )}
          </div>

          {/* Client name */}
          <input
            type="text"
            value={name}
            onChange={(e) => onChange(nameKey, e.target.value)}
            placeholder={`Client ${n} name`}
            className="flex-1 min-w-0 rounded-md border border-input bg-background px-2 py-1 text-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
          />
        </div>

        {/* Row 2: URL paste input + upload button + clear */}
        <div className="flex items-center gap-1.5">
          <input
            type="url"
            value={url}
            onChange={(e) => onChange(urlKey, e.target.value)}
            placeholder="Paste logo URL  (or upload →)"
            className="flex-1 min-w-0 rounded-md border border-input bg-background px-2 py-1 text-xs text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring font-mono"
          />
          <LogoUploadButton
            value={url}
            fieldKey={urlKey}
            onChange={(v) => onChange(urlKey, v)}
          />
          {url && (
            <button
              onClick={() => onChange(urlKey, "")}
              className="w-6 h-6 rounded flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors shrink-0"
              title="Clear logo"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function LogoUploadButton({
  value, fieldKey, onChange,
}: {
  value: string;
  fieldKey: string;
  onChange: (v: string) => void;
}) {
  const { toast } = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const allowed = ["image/svg+xml", "image/png", "image/jpeg", "image/webp"];
    if (!allowed.includes(file.type)) {
      toast({ title: "Unsupported type", description: "SVG, PNG, JPG or WebP only.", variant: "destructive" });
      return;
    }
    if (file.size > 1 * 1024 * 1024) {
      toast({ title: "Too large", description: "Max 1 MB per logo.", variant: "destructive" });
      return;
    }
    setUploading(true);
    const ext  = file.name.split(".").pop() ?? "png";
    const path = `client-logos/${fieldKey}-${Date.now()}.${ext}`;
    const { error } = await supabase.storage.from("assets").upload(path, file, { upsert: true });
    if (error) {
      toast({ title: "Upload failed", description: error.message, variant: "destructive" });
      setUploading(false);
      return;
    }
    const { data: urlData } = supabase.storage.from("assets").getPublicUrl(path);
    onChange(urlData.publicUrl);
    toast({ title: "Logo uploaded!", description: "Hit Save to apply." });
    setUploading(false);
    e.target.value = "";
  };

  return (
    <>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className={cn(
          "w-6 h-6 rounded flex items-center justify-center transition-colors",
          value
            ? "text-green-500 bg-green-500/10 hover:bg-green-500/20"
            : "text-muted-foreground bg-muted hover:text-primary hover:bg-primary/10"
        )}
        title={value ? "Replace logo" : "Upload logo"}
      >
        {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/svg+xml,image/png,image/jpeg,image/webp"
        className="hidden"
        onChange={handleFile}
      />
    </>
  );
}

// ─── Field ────────────────────────────────────────────────────────────────────

function Field({ label, value, onChange, placeholder, long }: {
  label: string; value: string; onChange: (v: string) => void;
  placeholder?: string; long?: boolean;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const resize = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.max(long ? 80 : 36, el.scrollHeight) + "px";
  }, [long]);
  useEffect(() => { resize(); }, [value, resize]);

  return (
    <div>
      <label className="block text-xs font-semibold text-foreground mb-1.5">{label}</label>
      <textarea
        ref={ref}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        onInput={resize}
        rows={long ? 3 : 1}
        className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none overflow-hidden"
      />
    </div>
  );
}

export default Admin;
