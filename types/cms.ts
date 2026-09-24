// =============================================================================
// KBP ENERGY PRIVATE LIMITED — PUBLIC WEBSITE CMS TYPE DEFINITIONS
// =============================================================================

export interface PublicCompanyProfile {
  id: string;
  company_id: string;
  company_name: string;
  tagline?: string | null;
  summary?: string | null;
  full_description?: string | null;
  incorporation_year?: string | null;
  gstin_display?: string | null;
  cin_display?: string | null;
  is_published: boolean;
  published_at?: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface PublicCompanyWork {
  id: string;
  company_id: string;
  title: string;
  slug: string;
  category: string;
  short_summary: string;
  full_content?: string | null;
  icon_name: string;
  image_url?: string | null;
  display_order: number;
  is_active: boolean;
  is_published: boolean;
  published_at?: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface MilestoneItem {
  year: string;
  title: string;
  description: string;
}

export interface LeadershipItem {
  name: string;
  role: string;
  bio?: string;
  photo_url?: string;
}

export interface PublicAboutContent {
  id: string;
  company_id: string;
  hero_headline?: string | null;
  hero_subheadline?: string | null;
  mission_statement?: string | null;
  vision_statement?: string | null;
  founder_message?: string | null;
  company_milestones: MilestoneItem[];
  leadership_team: LeadershipItem[];
  is_published: boolean;
  published_at?: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface PublicContactContent {
  id: string;
  company_id: string;
  primary_email?: string | null;
  inquiry_email?: string | null;
  primary_phone?: string | null;
  secondary_phone?: string | null;
  registered_office_address?: string | null;
  site_office_address?: string | null;
  working_hours?: string | null;
  google_maps_embed_url?: string | null;
  is_published: boolean;
  published_at?: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

export interface PublicProjectShowcase {
  id: string;
  company_id: string;
  internal_project_id?: string | null;
  public_title: string;
  slug: string;
  category: string;
  public_location?: string | null;
  system_capacity?: string | null;
  client_industry?: string | null;
  scope_description: string;
  highlights: string[];
  cover_image_url?: string | null;
  gallery_images: string[];
  completion_date_label?: string | null;
  display_order: number;
  is_featured: boolean;
  is_published: boolean;
  published_at?: string | null;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}
