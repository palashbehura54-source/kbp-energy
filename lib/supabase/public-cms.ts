// =============================================================================
// KBP ENERGY PRIVATE LIMITED — PUBLIC WEBSITE CMS DATA FETCHER
// Anonymous server-side data loading for public pages (/, /about, /projects, /contact)
// ZERO access to private business/ERP records
// =============================================================================

import { createClient } from "./server";
import {
  PublicCompanyProfile,
  PublicCompanyWork,
  PublicProjectShowcase,
  PublicAboutContent,
  PublicContactContent,
} from "@/types/cms";

// Default Fallback Profile
export const DEFAULT_PROFILE: PublicCompanyProfile = {
  id: "default",
  company_id: "00000000-0000-0000-0000-000000000001",
  company_name: "KBP ENERGY PRIVATE LIMITED",
  tagline: "Reliable Energy, Electrical & Engineering Solutions",
  summary:
    "An established engineering and contracting firm based in Bhubaneswar, Odisha. Delivering practical, dependable execution across commercial, industrial, and infrastructure assignments.",
  full_description:
    "KBP ENERGY PRIVATE LIMITED is a registered private engineering and energy contracting company incorporated under the Companies Act, 2013. We specialize in rooftop solar installations, ground-mount power plants, high-tension (HT) electrical substations, and industrial energy maintenance across Odisha and Eastern India.",
  incorporation_year: "2017",
  gstin_display: "21AAECK6542P1Z2",
  cin_display: "U74999OR2017PTC028012",
  is_published: true,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

// Default Fallback Works
export const DEFAULT_WORKS: PublicCompanyWork[] = [
  {
    id: "def-w1",
    company_id: "00000000-0000-0000-0000-000000000001",
    title: "Solar EPC & Rooftop Power",
    slug: "solar-epc-rooftop",
    category: "Renewable Energy",
    short_summary: "Turnkey solar photovoltaic installations for commercial, industrial, and institutional rooftops.",
    full_content: "End-to-end solar EPC services including shadow analysis, structure design, high-efficiency monocrystalline module procurement, inverter synchronization, net-metering liaisoning, and grid commissioning.",
    icon_name: "Sun",
    display_order: 1,
    is_active: true,
    is_published: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
  {
    id: "def-w2",
    company_id: "00000000-0000-0000-0000-000000000001",
    title: "Ground-Mount Solar Power Plants",
    slug: "ground-mount-solar",
    category: "Renewable Energy",
    short_summary: "MW-scale ground-mounted solar power plant engineering, civil foundation, and grid interconnection.",
    full_content: "Comprehensive ground-mount solar infrastructure development covering land preparation, pile driving, hot-dip galvanized mounting structures, central inverter stations, and evacuation transmission lines.",
    icon_name: "Zap",
    display_order: 2,
    is_active: true,
    is_published: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
  {
    id: "def-w3",
    company_id: "00000000-0000-0000-0000-000000000001",
    title: "HT Substation & Electrical Transmission",
    slug: "ht-substation-transmission",
    category: "Electrical Contracting",
    short_summary: "Installation, testing, and commissioning of 11kV/33kV indoor and outdoor substations.",
    full_content: "Design, erection, and statutory inspection of transformers, vacuum circuit breakers (VCB), HT metering cubicles, control panels, and underground HT power cabling networks.",
    icon_name: "Building2",
    display_order: 3,
    is_active: true,
    is_published: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
  {
    id: "def-w4",
    company_id: "00000000-0000-0000-0000-000000000001",
    title: "Industrial Operations & Maintenance (O&M)",
    slug: "industrial-om-services",
    category: "Operations & Maintenance",
    short_summary: "Preventive maintenance, thermography inspections, module cleaning, and energy yield optimization.",
    full_content: "Scheduled preventive maintenance, string-level monitoring, transformer oil filtration, inverter servicing, and 24/7 breakdown support to guarantee maximum system uptime and plant performance.",
    icon_name: "ShieldCheck",
    display_order: 4,
    is_active: true,
    is_published: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
];

// Default Fallback Project Showcases (Strictly public info)
export const DEFAULT_SHOWCASES: PublicProjectShowcase[] = [
  {
    id: "def-p1",
    company_id: "00000000-0000-0000-0000-000000000001",
    public_title: "150 kW Commercial Rooftop Solar Installation",
    slug: "150kw-infocity-commercial-rooftop",
    category: "Commercial Solar",
    public_location: "Infocity Area, Bhubaneswar, Odisha",
    system_capacity: "150 kW DC",
    client_industry: "Information Technology & Corporate Campus",
    scope_description: "Complete turnkey EPC installation of 150 kW grid-tied solar rooftop power plant. Equipped with 540W Mono PERC modules, string inverters, and cloud-based generation monitoring.",
    highlights: ["540W Mono PERC Modules", "Grid-tied Inverters", "Aluminium Walkways & Lifelines", "Zero Export Controller"],
    cover_image_url: "https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=1000&q=80",
    gallery_images: [],
    completion_date_label: "Commissioned 2026",
    display_order: 1,
    is_featured: true,
    is_published: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
  {
    id: "def-p2",
    company_id: "00000000-0000-0000-0000-000000000001",
    public_title: "500 kW Ground-Mounted Industrial Solar Plant",
    slug: "500kw-khordha-ground-mount-solar",
    category: "Industrial Solar",
    public_location: "Khordha Industrial Zone, Odisha",
    system_capacity: "500 kW DC",
    client_industry: "Heavy Manufacturing & Fabrication Industry",
    scope_description: "Engineering, procurement, and construction of a 500 kW ground-mounted captive solar installation to offset high peak power demand and reduce industrial carbon footprint.",
    highlights: ["Hot-Dip Galvanized Pile Structures", "Central Evacuation Yard", "LT Panel Integration", "SCADA Monitoring"],
    cover_image_url: "https://images.unsplash.com/photo-1497440001374-f26997328c1b?auto=format&fit=crop&w=1000&q=80",
    gallery_images: [],
    completion_date_label: "Commissioned 2026",
    display_order: 2,
    is_featured: true,
    is_published: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
  {
    id: "def-p3",
    company_id: "00000000-0000-0000-0000-000000000001",
    public_title: "33kV Substation & HT Cabling Infrastructure",
    slug: "33kv-substation-ht-cabling",
    category: "Substation Infrastructure",
    public_location: "Bhubaneswar Peripheral Infrastructure, Odisha",
    system_capacity: "33kV / 11kV Substation",
    client_industry: "Power Utility & Infrastructure Development",
    scope_description: "Turnkey erection, testing, and commissioning of 33kV switchyard, vacuum circuit breakers (VCB), and underground armoured HT power cable laying with statutory electrical approvals.",
    highlights: ["33kV Vacuum Circuit Breakers", "Underground HT Trenching", "Transformer Yard", "Statutory CEA Inspection"],
    cover_image_url: "https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1000&q=80",
    gallery_images: [],
    completion_date_label: "Target Q4 2026",
    display_order: 3,
    is_featured: true,
    is_published: true,
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  },
];

// Default Fallback About Content
export const DEFAULT_ABOUT: PublicAboutContent = {
  id: "def-about",
  company_id: "00000000-0000-0000-0000-000000000001",
  hero_headline: "Engineering & Energy Infrastructure Specialists",
  hero_subheadline: "Delivering quality, reliability, and engineering execution across Odisha and Eastern India.",
  mission_statement: "To deliver reliable, high-efficiency solar and electrical infrastructure solutions that empower industries and communities to transition towards dependable, clean power.",
  vision_statement: "To be the most trusted engineering and energy contracting partner in Eastern India, recognized for uncompromised engineering safety and execution excellence.",
  founder_message: "At KBP ENERGY PRIVATE LIMITED, our approach centers around practical engineering, technical rigor, and honest client communication. Every kilowatt of solar capacity and every kilometre of electrical line we build is executed with long-term reliability in mind.",
  company_milestones: [
    { year: "2017", title: "Company Incorporation", description: "Incorporated under the Companies Act, 2013 with headquarters in Bhubaneswar, Odisha." },
    { year: "2020", title: "Expansion into Solar EPC", description: "Expanded commercial operations into commercial and industrial solar photovoltaic installations." },
    { year: "2023", title: "Substation Contracting", description: "Licensed execution of HT electrical substations and industrial power distribution." },
    { year: "2026", title: "Statewide Deployment", description: "Operating active project deployments across Bhubaneswar, Khordha, and industrial corridors." },
  ],
  leadership_team: [
    { name: "Technical Leadership Team", role: "Project & Engineering Direction", bio: "Over 15+ combined years of power sector engineering, project management, and grid commissioning experience." }
  ],
  is_published: true,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

// Default Fallback Contact Content
export const DEFAULT_CONTACT: PublicContactContent = {
  id: "def-contact",
  company_id: "00000000-0000-0000-0000-000000000001",
  primary_email: "contact@kbpenergy.com",
  inquiry_email: "projects@kbpenergy.com",
  primary_phone: "+91 98610 12345",
  secondary_phone: "+91 674 2345678",
  registered_office_address: "Plot No. 43, Rangabazar, Bhubaneswar, Khordha, Odisha – 751014, India",
  site_office_address: "Khordha Industrial Estate, Odisha, India",
  working_hours: "Monday – Saturday: 9:00 AM – 6:30 PM (IST)",
  google_maps_embed_url: null,
  is_published: true,
  created_at: "2026-01-01T00:00:00Z",
  updated_at: "2026-01-01T00:00:00Z",
};

// -----------------------------------------------------------------------------
// Public Data Fetchers
// -----------------------------------------------------------------------------
export async function getPublishedCompanyProfile(): Promise<PublicCompanyProfile> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("public_company_profile")
      .select("*")
      .eq("is_published", true)
      .is("deleted_at", null)
      .order("updated_at", { ascending: false })
      .limit(1)
      .single();

    return data || DEFAULT_PROFILE;
  } catch {
    return DEFAULT_PROFILE;
  }
}

export async function getPublishedCompanyWorks(): Promise<PublicCompanyWork[]> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("public_company_works")
      .select("*")
      .eq("is_published", true)
      .eq("is_active", true)
      .is("deleted_at", null)
      .order("display_order", { ascending: true });

    return data && data.length > 0 ? data : DEFAULT_WORKS;
  } catch {
    return DEFAULT_WORKS;
  }
}

export async function getPublishedProjectShowcases(): Promise<PublicProjectShowcase[]> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("public_project_showcase")
      .select("*")
      .eq("is_published", true)
      .is("deleted_at", null)
      .order("display_order", { ascending: true });

    return data && data.length > 0 ? data : DEFAULT_SHOWCASES;
  } catch {
    return DEFAULT_SHOWCASES;
  }
}

export async function getPublishedAboutContent(): Promise<PublicAboutContent> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("public_about_content")
      .select("*")
      .eq("is_published", true)
      .is("deleted_at", null)
      .order("updated_at", { ascending: false })
      .limit(1)
      .single();

    return data || DEFAULT_ABOUT;
  } catch {
    return DEFAULT_ABOUT;
  }
}

export async function getPublishedContactContent(): Promise<PublicContactContent> {
  try {
    const supabase = createClient();
    const { data } = await supabase
      .from("public_contact_content")
      .select("*")
      .eq("is_published", true)
      .is("deleted_at", null)
      .order("updated_at", { ascending: false })
      .limit(1)
      .single();

    return data || DEFAULT_CONTACT;
  } catch {
    return DEFAULT_CONTACT;
  }
}
