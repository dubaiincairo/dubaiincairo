import { DEFAULT_WHATSAPP_PHONE, WHATSAPP_QUICK_REPLIES } from "@/lib/whatsapp";

// Central registry of ALL editable content keys on the website.
// The admin panel uses this as source of truth — fields appear even if not yet in DB.

export interface ContentField {
  section: string;
  key: string;
  label: string;
  defaultValue: string;
  type?: "upload";
}

export const sectionOrder = [
  "nav", "hero", "stats", "about", "edges", "values", "services",
  "founder", "clients", "tech", "legal", "contact", "google", "odoo", "zoho", "footer", "whatsapp", "seo",
];

export const sectionLabels: Record<string, string> = {
  nav: "Navigation",
  hero: "Hero Section",
  stats: "Statistics",
  about: "About Section",
  edges: "Why We're Different",
  values: "Our Values",
  services: "Services / Studios",
  founder: "Founder Section",
  clients: "Clients Section",
  tech: "Tech Stack",
  legal: "Legal & Registration",
  contact: "Contact Section",
  google: "Google Business",
  odoo: "Odoo Partner Page",
  zoho: "Zoho Partner Page",
  footer: "Footer",
  whatsapp: "WhatsApp Chat",
  seo: "SEO & Sitelinks Metadata",
};

export const contentRegistry: ContentField[] = [
  // ── Nav ──
  { section: "nav", key: "nav_brand_1", label: "Brand Word 1", defaultValue: "Dubai" },
  { section: "nav", key: "nav_brand_2", label: "Brand Word 2 (connector)", defaultValue: "in" },
  { section: "nav", key: "nav_brand_3", label: "Brand Word 3", defaultValue: "Cairo" },
  { section: "nav", key: "nav_link_home", label: "Home", defaultValue: "Home" },
  { section: "nav", key: "nav_link_services", label: "Services Menu", defaultValue: "Services" },
  { section: "nav", key: "nav_link_cases", label: "Case Studies", defaultValue: "Case Studies" },
  { section: "nav", key: "nav_link_partnerships", label: "Partnerships Menu", defaultValue: "Partnerships" },
  { section: "nav", key: "nav_link_company", label: "Company Menu", defaultValue: "Company" },
  { section: "nav", key: "nav_link_studios", label: "Studios", defaultValue: "Studios" },
  { section: "nav", key: "nav_link_tech", label: "Technology", defaultValue: "Technology" },
  { section: "nav", key: "nav_link_careers", label: "Careers", defaultValue: "Careers" },
  { section: "nav", key: "nav_link_faq", label: "FAQ", defaultValue: "FAQ" },
  { section: "nav", key: "nav_cta", label: "Nav CTA Button", defaultValue: "Get Started" },

  // ── Hero ──
  { section: "hero", key: "hero_tagline", label: "Tagline Badge", defaultValue: "Dubai's Quality · Cairo's Reach" },
  { section: "hero", key: "hero_headline", label: "Main Headline", defaultValue: "Data-Powered Growth. Science-Fueled Success." },
  { section: "hero", key: "hero_subheadline", label: "Sub-headline", defaultValue: "We help ambitious businesses grow through the internet — with proven systems, measurable results, and a commitment to doing things differently." },
  { section: "hero", key: "hero_cta_primary", label: "Primary CTA Button", defaultValue: "Explore Our Services" },
  { section: "hero", key: "hero_cta_secondary", label: "Secondary CTA Button", defaultValue: "Talk to Our Team" },

  // ── Stats ──
  { section: "stats", key: "stat_projects", label: "Stat 1 Value", defaultValue: "216" },
  { section: "stats", key: "stat_projects_label", label: "Stat 1 Label", defaultValue: "Successful Projects" },
  { section: "stats", key: "stat_clients", label: "Stat 2 Value", defaultValue: "36+" },
  { section: "stats", key: "stat_clients_label", label: "Stat 2 Label", defaultValue: "Clients Served" },
  { section: "stats", key: "stat_years", label: "Stat 3 Value", defaultValue: "10K+" },
  { section: "stats", key: "stat_years_label", label: "Stat 3 Label", defaultValue: "Leads Generated" },
  { section: "stats", key: "stat_digital", label: "Stat 4 Value", defaultValue: "100%" },
  { section: "stats", key: "stat_digital_label", label: "Stat 4 Label", defaultValue: "Digital Operation" },

  // ── About ──
  { section: "about", key: "about_subtitle", label: "Section Subtitle", defaultValue: "Who We Are" },
  { section: "about", key: "about_headline", label: "Section Headline", defaultValue: "A Digital Agency Built on Science, Not Guesswork" },
  { section: "about", key: "about_body", label: "Body Paragraph 1", defaultValue: "Dubai'nCairo helps brands grow online through data-driven marketing and eBusiness solutions." },
  { section: "about", key: "about_body_2", label: "Body Paragraph 2", defaultValue: "We are 100% digital by design. No physical overhead. No wasted time. Just a focused, talented team — available to you from anywhere." },

  // ── Edges ──
  { section: "edges", key: "edges_subtitle", label: "Section Subtitle", defaultValue: "Why We're Different" },
  { section: "edges", key: "edges_headline", label: "Section Headline", defaultValue: "An AI-First Way to Grow Your Business Online" },
  ...Array.from({ length: 6 }, (_, i) => [
    { section: "edges", key: `edge_${i+1}_title`, label: `Card ${i+1} Title`, defaultValue: `Edge ${i+1}` },
    { section: "edges", key: `edge_${i+1}_desc`, label: `Card ${i+1} Description`, defaultValue: "" },
  ]).flat(),

  // ── Values ──
  { section: "values", key: "values_subtitle", label: "Section Subtitle", defaultValue: "What We Stand For" },
  { section: "values", key: "values_headline", label: "Section Headline", defaultValue: "The Principles Behind Every Project" },
  ...Array.from({ length: 6 }, (_, i) => [
    { section: "values", key: `value_${i+1}_title`, label: `Value ${i+1} Title`, defaultValue: `Value ${i+1}` },
    { section: "values", key: `value_${i+1}_desc`, label: `Value ${i+1} Description`, defaultValue: "" },
  ]).flat(),

  // ── Services ──
  { section: "services", key: "services_subtitle", label: "Section Subtitle", defaultValue: "Our Studios" },
  { section: "services", key: "services_headline", label: "Section Headline", defaultValue: "Six Specialized Studios. One AI-Driven Methodology." },
  ...Array.from({ length: 6 }, (_, i) => [
    { section: "services", key: `service_${i+1}_title`, label: `Studio ${i+1} Title`, defaultValue: `Service ${i+1}` },
    { section: "services", key: `service_${i+1}_desc`, label: `Studio ${i+1} Description`, defaultValue: "" },
  ]).flat(),

  // ── Founder ──
  { section: "founder", key: "founder_subtitle", label: "Section Subtitle", defaultValue: "A Message from Our Founder" },
  { section: "founder", key: "founder_headline", label: "Section Headline", defaultValue: "Built by Someone Who's Been in the Trenches" },
  { section: "founder", key: "founder_body", label: "Founder Body", defaultValue: "Abdalla Hassan Elfouly founded Dubai in Cairo with a bold vision: a digital world teeming with opportunity and a belief that technology can fundamentally transform the way businesses operate and grow." },
  { section: "founder", key: "founder_education", label: "Founder Education", defaultValue: "" },
  { section: "founder", key: "founder_quote", label: "Founder Quote", defaultValue: "Strategy without implementation is a document. Implementation without strategy is noise. The discipline to keep both together, and to charge accordingly, is a market position that most agencies are structurally incapable of holding." },
  { section: "founder", key: "founder_attribution", label: "Quote Attribution", defaultValue: "— Abdalla Hassan Elfouly, CEO & Co-Founder" },
  { section: "founder", key: "founder_photo_url", label: "Founder Photo URL", defaultValue: "https://tblfnxaedhmwydjqngnb.supabase.co/storage/v1/object/public/assets/founder-photo/1778849606599.jpeg" },
  { section: "founder", key: "founder_image", label: "Founder Photo URL (alias)", defaultValue: "" },

  // ── Clients ──
  { section: "clients", key: "clients_subtitle", label: "Section Subtitle", defaultValue: "Success Partners" },
  { section: "clients", key: "clients_headline", label: "Section Headline", defaultValue: "Trusted by Brands That Mean Business" },
  { section: "clients", key: "clients_description", label: "Section Description", defaultValue: "From global pharmaceutical giants to beloved local names." },
  { section: "clients", key: "clients_list", label: "Client Names (one per line or comma-separated)", defaultValue: "Novartis,Sanofi,Roche" },

  // ── Tech ──
  { section: "tech", key: "tech_subtitle", label: "Section Subtitle", defaultValue: "Our Tech Stack" },
  { section: "tech", key: "tech_headline", label: "Section Headline", defaultValue: "AI-Integrated Solutions. Proven Tools." },
  ...Array.from({ length: 6 }, (_, i) => [
    { section: "tech", key: `tech_${i+1}_label`, label: `Category ${i+1} Label`, defaultValue: `Category ${i+1}` },
    { section: "tech", key: `tech_${i+1}_tools`, label: `Category ${i+1} Tools (comma-separated)`, defaultValue: "" },
  ]).flat(),

  // ── Legal ──
  { section: "legal", key: "legal_subtitle", label: "Section Subtitle", defaultValue: "Registered, Licensed & Ready to Operate" },
  { section: "legal", key: "legal_company_name", label: "Company Name", defaultValue: "Dubai in Cairo for Digital Marketing & eBusiness Solutions LLC" },
  { section: "legal", key: "legal_company_type", label: "Company Type", defaultValue: "A Limited Liability Company" },
  { section: "legal", key: "legal_reg_label", label: "Registration Label", defaultValue: "Commercial Registration" },
  { section: "legal", key: "legal_reg", label: "Registration Number", defaultValue: "163772" },
  { section: "legal", key: "legal_membership_label", label: "Membership Label", defaultValue: "Membership No." },
  { section: "legal", key: "legal_membership", label: "Membership Number", defaultValue: "4568" },
  { section: "legal", key: "legal_tax_label", label: "Tax Label", defaultValue: "Tax Registration" },
  { section: "legal", key: "legal_tax", label: "Tax Number", defaultValue: "168-626-168" },
  { section: "legal", key: "legal_sector_label", label: "Sector Label", defaultValue: "Sector" },
  { section: "legal", key: "legal_sector", label: "Sector Value", defaultValue: "IT & Telecom" },
  { section: "legal", key: "legal_address", label: "Address", defaultValue: "100 Al-Mirghany Street, Abu Dhabi Bank Building, 1st Floor, Heliopolis, Cairo" },

  // ── Contact ──
  { section: "contact", key: "contact_subtitle", label: "Section Subtitle", defaultValue: "Get Started" },
  { section: "contact", key: "contact_headline", label: "Contact Headline", defaultValue: "Ready to Grow? Let's Build Something Real." },
  { section: "contact", key: "contact_subtext", label: "Contact Subtext", defaultValue: "We're committed to delivering the best AI-driven digital marketing and eCommerce services." },
  { section: "contact", key: "contact_name_label", label: "Name Field Label", defaultValue: "Name *" },
  { section: "contact", key: "contact_name_placeholder", label: "Name Placeholder", defaultValue: "Your name" },
  { section: "contact", key: "contact_email_label", label: "Email Field Label", defaultValue: "Email *" },
  { section: "contact", key: "contact_email_placeholder", label: "Email Placeholder", defaultValue: "you@company.com" },
  { section: "contact", key: "contact_phone_label", label: "Phone Field Label", defaultValue: "Phone (optional)" },
  { section: "contact", key: "contact_phone_placeholder", label: "Phone Placeholder", defaultValue: "+1 234 567 890" },
  { section: "contact", key: "contact_message_label", label: "Message Field Label", defaultValue: "Message *" },
  { section: "contact", key: "contact_message_placeholder", label: "Message Placeholder", defaultValue: "Tell us about your project and goals..." },
  { section: "contact", key: "contact_cta", label: "Submit Button Text", defaultValue: "Start a Project" },
  { section: "contact", key: "contact_success_title", label: "Success Title", defaultValue: "Thank You!" },
  { section: "contact", key: "contact_success_msg", label: "Success Message", defaultValue: "We'll get back to you within 24 hours." },
  { section: "contact", key: "contact_success_btn", label: "Send Another Button", defaultValue: "Send Another Message" },
  { section: "contact", key: "contact_location_1", label: "Location 1", defaultValue: "Cairo, Egypt" },
  { section: "contact", key: "contact_location_2", label: "Location 2", defaultValue: "Dubai, UAE" },

  // ── Footer ──
  { section: "footer", key: "footer_tagline", label: "Footer Tagline", defaultValue: "From Dubai to Cairo, we transferred the scope, the challenges, and the quality." },
  { section: "footer", key: "footer_copyright", label: "Copyright Text", defaultValue: "© Dubai in Cairo for Digital Marketing & eBusiness Solutions LLC · All Rights Reserved" },
  { section: "footer", key: "footer_phone_1", label: "Phone 1 (Egypt)", defaultValue: "+20 120 200 0068" },
  { section: "footer", key: "footer_phone_2", label: "Phone 2 (Saudi Arabia)", defaultValue: "+966 59 597 9064" },

  // ── SEO & Sitelinks ──
  { section: "seo", key: "seo_home_title", label: "Home: Page Title", defaultValue: "Dubai in Cairo LLC — Digital Marketing and eBusiness Consultancy" },
  { section: "seo", key: "seo_home_description", label: "Home: Meta Description", defaultValue: "Cairo's leading digital marketing and eBusiness solutions agency, delivering data-driven growth across Egypt and the Middle East." },
  { section: "seo", key: "seo_home_og_image", label: "Home: Social Share Image URL", defaultValue: "https://dubaiincairo.com/og-image.jpg" },
  { section: "seo", key: "seo_studios_title", label: "Studios: Page Title", defaultValue: "Marketing Studios — Dubai in Cairo" },
  { section: "seo", key: "seo_studios_description", label: "Studios: Meta Description", defaultValue: "Full-suite creative branding, media production, and digital marketing studios delivering measurable growth." },
  { section: "seo", key: "seo_cases_title", label: "Case Studies: Page Title", defaultValue: "Case Studies & Client Results — Dubai in Cairo" },
  { section: "seo", key: "seo_cases_description", label: "Case Studies: Meta Description", defaultValue: "Verified client growth metrics, performance case studies, and digital transformations across Egypt and the Gulf." },
  { section: "seo", key: "seo_tech_title", label: "Tech Stack: Page Title", defaultValue: "Enterprise Tech Stack & ERP — Dubai in Cairo" },
  { section: "seo", key: "seo_tech_description", label: "Tech Stack: Meta Description", defaultValue: "Modern technology stacks, cloud infrastructure, API engineering, and certified ERP integrations." },
  { section: "seo", key: "seo_odoo_title", label: "Odoo Partner: Page Title", defaultValue: "Official Odoo ERP Partner Egypt — Dubai in Cairo" },
  { section: "seo", key: "seo_odoo_description", label: "Odoo Partner: Meta Description", defaultValue: "Certified Odoo ERP partner in Egypt. Enterprise solution design, customization, and seamless migration." },
  { section: "seo", key: "seo_careers_title", label: "Careers: Page Title", defaultValue: "Careers & Open Positions — Dubai in Cairo" },
  { section: "seo", key: "seo_careers_description", label: "Careers: Meta Description", defaultValue: "Join Dubai in Cairo's elite team of digital strategists, software engineers, and creative producers." },
  { section: "seo", key: "seo_faq_title", label: "FAQ: Page Title", defaultValue: "Frequently Asked Questions — Dubai in Cairo" },
  { section: "seo", key: "seo_faq_description", label: "FAQ: Meta Description", defaultValue: "Frequently asked questions regarding our digital marketing scopes, contracts, and delivery." },
  { section: "seo", key: "seo_privacy_title", label: "Privacy Policy: Page Title", defaultValue: "Privacy Policy — Dubai in Cairo" },
  { section: "seo", key: "seo_privacy_description", label: "Privacy Policy: Meta Description", defaultValue: "Privacy policy and client data protection terms for Dubai in Cairo LLC." },
  { section: "seo", key: "seo_global_og_image", label: "Global: Default OG Image URL", defaultValue: "https://dubaiincairo.com/og-image.jpg" },
  { section: "seo", key: "seo_ga4_id", label: "Analytics: Google Analytics 4 ID", defaultValue: "" },
  { section: "seo", key: "seo_gsc_verification", label: "Analytics: Google Search Console Verification", defaultValue: "" },

  // ── Contact (moved from Sanity) ──
  { section: "contact", key: "contact_service_label", label: "Service Label", defaultValue: "Service of interest" },
  { section: "contact", key: "contact_trust_1", label: "Trust 1", defaultValue: "Response within 24 hours" },
  { section: "contact", key: "contact_trust_2", label: "Trust 2", defaultValue: "Free consultation call" },
  { section: "contact", key: "contact_trust_3", label: "Trust 3", defaultValue: "Transparent pricing" },
  { section: "contact", key: "contact_company_label", label: "Company Field Label", defaultValue: "Company" },
  { section: "contact", key: "contact_company_placeholder", label: "Company Placeholder", defaultValue: "Company name" },

  // ── Founder (moved from Sanity) ──
  { section: "founder", key: "founder_calendly_url", label: "Booking Link (empty hides the button)", defaultValue: "" },
  { section: "founder", key: "founder_cta_label", label: "Cta Label", defaultValue: "Reserve a Consultation" },
  { section: "founder", key: "founder_name", label: "Name", defaultValue: "Abdalla Hassan Elfouly" },

  // ── Google (moved from Sanity) ──
  { section: "google", key: "google_biz_category", label: "Biz Category", defaultValue: "Digital Marketing Agency" },
  { section: "google", key: "google_biz_name", label: "Biz Name", defaultValue: "Dubai in Cairo" },
  { section: "google", key: "google_cta", label: "Cta", defaultValue: "View on Google Maps" },
  { section: "google", key: "google_rating", label: "Rating", defaultValue: "5.0" },

  // ── Odoo (moved from Sanity) ──
  { section: "odoo", key: "odoo_cta_body", label: "Cta Body", defaultValue: "Let's connect your Odoo environment to your actual business workflows. Our implementation team handles setup, migration, and training end to end." },
  { section: "odoo", key: "odoo_cta_btn", label: "Cta Btn", defaultValue: "Get in Touch" },
  { section: "odoo", key: "odoo_hero_body_1", label: "Hero Body 1", defaultValue: "We are now a verified Odoo partner, enabling our clients to operate within a fully integrated, closed-loop ecosystem that connects eCommerce, digital marketing, and backend operations. We believe that impactful marketing cannot exist in isolation — real, scalable results require a robust ERP system that digitally manages and synchronizes all operational processes." },
  { section: "odoo", key: "odoo_hero_body_2", label: "Hero Body 2", defaultValue: "As an Odoo partner, we bridge the gap between powerful technology and effective marketing. We don't just implement software; we architect complete business systems." },
  { section: "odoo", key: "odoo_suite_1_title", label: "Suite 1 Title", defaultValue: "Sales & CRM" },
  { section: "odoo", key: "odoo_suite_2_title", label: "Suite 2 Title", defaultValue: "Marketing Automation" },
  { section: "odoo", key: "odoo_suite_3_title", label: "Suite 3 Title", defaultValue: "eCommerce" },
  { section: "odoo", key: "odoo_suite_4_title", label: "Suite 4 Title", defaultValue: "Inventory & Logistics" },
  { section: "odoo", key: "odoo_suite_5_title", label: "Suite 5 Title", defaultValue: "Accounting & Finance" },
  { section: "odoo", key: "odoo_suite_6_title", label: "Suite 6 Title", defaultValue: "HR & Payroll" },
  { section: "odoo", key: "odoo_suite_7_title", label: "Suite 7 Title", defaultValue: "Project Management" },
  { section: "odoo", key: "odoo_suite_8_title", label: "Suite 8 Title", defaultValue: "Manufacturing" },
  { section: "odoo", key: "odoo_suite_9_title", label: "Suite 9 Title", defaultValue: "Point of Sale" },

  // ── Seo (moved from Sanity) ──
  { section: "seo", key: "seo_yanolja_description", label: "Yanolja Description", defaultValue: "Dubai in Cairo and Yanolja Cloud — hospitality tech and digital marketing for hotels and tourism brands." },
  { section: "seo", key: "seo_yanolja_title", label: "Yanolja Title", defaultValue: "Yanolja Cloud Partnership | Dubai in Cairo" },
  { section: "seo", key: "seo_zoho_description", label: "Zoho Description", defaultValue: "Dubai in Cairo is a Zoho partner. CRM, marketing automation, and business intelligence for growth-focused brands." },
  { section: "seo", key: "seo_zoho_title", label: "Zoho Title", defaultValue: "Zoho Partnership | Dubai in Cairo" },

  // ── Zoho (moved from Sanity) ──
  { section: "zoho", key: "zoho_cta_body", label: "Cta Body", defaultValue: "Let's connect your Zoho environment to your actual business workflows. Our enablement team handles implementation, integration, and team training end to end." },
  { section: "zoho", key: "zoho_cta_btn", label: "Cta Btn", defaultValue: "Get in Touch" },
  { section: "zoho", key: "zoho_suite_1_title", label: "Suite 1 Title", defaultValue: "Zoho CRM" },
  { section: "zoho", key: "zoho_suite_2_title", label: "Suite 2 Title", defaultValue: "Zoho Campaigns" },
  { section: "zoho", key: "zoho_suite_3_title", label: "Suite 3 Title", defaultValue: "Zoho Analytics" },
  { section: "zoho", key: "zoho_suite_4_title", label: "Suite 4 Title", defaultValue: "Zoho Desk" },
  { section: "zoho", key: "zoho_suite_5_title", label: "Suite 5 Title", defaultValue: "Zoho Projects" },
  { section: "zoho", key: "zoho_suite_6_title", label: "Suite 6 Title", defaultValue: "Zoho One" },

  // ── WhatsApp chat ──
  { section: "whatsapp", key: "wa_phone", label: "WhatsApp Number (with country code)", defaultValue: DEFAULT_WHATSAPP_PHONE },
  { section: "whatsapp", key: "wa_teaser_title", label: "Teaser Text", defaultValue: "👋 Hi! Let's start a conversation" },
  { section: "whatsapp", key: "wa_teaser_cta", label: "Teaser Link", defaultValue: "Tap to chat →" },
  { section: "whatsapp", key: "wa_header_name", label: "Name", defaultValue: "Dubai in Cairo" },
  { section: "whatsapp", key: "wa_header_status", label: "Reply Time", defaultValue: "Typically replies within 1 hour" },
  { section: "whatsapp", key: "wa_opener_text", label: "Greeting", defaultValue: "👋 Hi there! How can we help you today?" },
  { section: "whatsapp", key: "wa_opener_hint", label: "Hint", defaultValue: "Pick one below" },
  ...WHATSAPP_QUICK_REPLIES.flatMap(({ label, message }, i) => [
    { section: "whatsapp", key: `wa_reply_${i + 1}_label`, label: "Button", defaultValue: label },
    { section: "whatsapp", key: `wa_reply_${i + 1}_message`, label: "Message It Writes", defaultValue: message },
  ]),
  { section: "whatsapp", key: "wa_open_label", label: "Open WhatsApp Button", defaultValue: "Write your own message" },
  { section: "whatsapp", key: "wa_footer_note", label: "Footer Note", defaultValue: "Opens WhatsApp with your message ready to send" },
  { section: "whatsapp", key: "wa_aria_open", label: "Open Button (screen readers)", defaultValue: "Open WhatsApp chat" },
  { section: "whatsapp", key: "wa_aria_close", label: "Close Button (screen readers)", defaultValue: "Close WhatsApp chat" },
  { section: "whatsapp", key: "wa_aria_dismiss", label: "Dismiss Button (screen readers)", defaultValue: "Dismiss" },
];
