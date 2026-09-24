-- =============================================================================
-- KBP ENERGY PRIVATE LIMITED — WEBSITE CONTENT MANAGEMENT SYSTEM (CMS)
-- Migration: 004_website_cms.sql
-- Dedicated public-facing content tables with strict RLS separation
-- =============================================================================

-- Enable UUID extension if not already enabled
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -----------------------------------------------------------------------------
-- 1. PUBLIC COMPANY PROFILE
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public_company_profile (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE CASCADE,
  company_name TEXT NOT NULL DEFAULT 'KBP ENERGY PRIVATE LIMITED',
  tagline TEXT DEFAULT 'Reliable Energy, Electrical & Engineering Solutions',
  summary TEXT,
  full_description TEXT,
  incorporation_year TEXT DEFAULT '2017',
  gstin_display TEXT DEFAULT '21AAECK6542P1Z2',
  cin_display TEXT DEFAULT 'U74999OR2017PTC028012',
  is_published BOOLEAN NOT NULL DEFAULT true,
  published_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public_company_profile ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public visitors can read published company profile"
  ON public_company_profile FOR SELECT
  TO anon, authenticated
  USING (is_published = true AND deleted_at IS NULL);

CREATE POLICY "Staff members can manage company profile"
  ON public_company_profile FOR ALL
  TO authenticated
  USING (company_id IN (SELECT company_id FROM company_members WHERE user_id = auth.uid()))
  WITH CHECK (company_id IN (SELECT company_id FROM company_members WHERE user_id = auth.uid()));

CREATE INDEX IF NOT EXISTS idx_pub_profile_published ON public_company_profile(is_published, deleted_at);

-- -----------------------------------------------------------------------------
-- 2. PUBLIC COMPANY WORKS & SERVICES
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public_company_works (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  slug TEXT NOT NULL,
  category TEXT NOT NULL,
  short_summary TEXT NOT NULL,
  full_content TEXT,
  icon_name TEXT DEFAULT 'Zap',
  image_url TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT true,
  is_published BOOLEAN NOT NULL DEFAULT true,
  published_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public_company_works ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public visitors can read published company works"
  ON public_company_works FOR SELECT
  TO anon, authenticated
  USING (is_published = true AND is_active = true AND deleted_at IS NULL);

CREATE POLICY "Staff members can manage company works"
  ON public_company_works FOR ALL
  TO authenticated
  USING (company_id IN (SELECT company_id FROM company_members WHERE user_id = auth.uid()))
  WITH CHECK (company_id IN (SELECT company_id FROM company_members WHERE user_id = auth.uid()));

CREATE INDEX IF NOT EXISTS idx_pub_works_published ON public_company_works(is_published, is_active, deleted_at);

-- -----------------------------------------------------------------------------
-- 3. PUBLIC PROJECT SHOWCASE (Decoupled from private ERP projects)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public_project_showcase (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE CASCADE,
  internal_project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  public_title TEXT NOT NULL,
  slug TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'Commercial Rooftop',
  public_location TEXT,
  system_capacity TEXT,
  client_industry TEXT,
  scope_description TEXT NOT NULL,
  highlights JSONB DEFAULT '[]'::jsonb,
  cover_image_url TEXT,
  gallery_images JSONB DEFAULT '[]'::jsonb,
  completion_date_label TEXT,
  display_order INTEGER NOT NULL DEFAULT 0,
  is_featured BOOLEAN NOT NULL DEFAULT false,
  is_published BOOLEAN NOT NULL DEFAULT true,
  published_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public_project_showcase ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public visitors can read published project showcase"
  ON public_project_showcase FOR SELECT
  TO anon, authenticated
  USING (is_published = true AND deleted_at IS NULL);

CREATE POLICY "Staff members can manage project showcase"
  ON public_project_showcase FOR ALL
  TO authenticated
  USING (company_id IN (SELECT company_id FROM company_members WHERE user_id = auth.uid()))
  WITH CHECK (company_id IN (SELECT company_id FROM company_members WHERE user_id = auth.uid()));

CREATE INDEX IF NOT EXISTS idx_pub_projects_published ON public_project_showcase(is_published, deleted_at);

-- -----------------------------------------------------------------------------
-- 4. PUBLIC ABOUT CONTENT
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public_about_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE CASCADE,
  hero_headline TEXT DEFAULT 'Engineering & Energy Infrastructure Specialists',
  hero_subheadline TEXT DEFAULT 'Delivering quality, reliability, and engineering execution across Odisha and Eastern India.',
  mission_statement TEXT DEFAULT 'To deliver reliable, high-efficiency solar and electrical infrastructure solutions that empower industries and communities.',
  vision_statement TEXT DEFAULT 'To be the most trusted engineering and energy contracting partner in Eastern India, recognized for uncompromised safety and execution excellence.',
  founder_message TEXT,
  company_milestones JSONB DEFAULT '[]'::jsonb,
  leadership_team JSONB DEFAULT '[]'::jsonb,
  is_published BOOLEAN NOT NULL DEFAULT true,
  published_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public_about_content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public visitors can read published about content"
  ON public_about_content FOR SELECT
  TO anon, authenticated
  USING (is_published = true AND deleted_at IS NULL);

CREATE POLICY "Staff members can manage about content"
  ON public_about_content FOR ALL
  TO authenticated
  USING (company_id IN (SELECT company_id FROM company_members WHERE user_id = auth.uid()))
  WITH CHECK (company_id IN (SELECT company_id FROM company_members WHERE user_id = auth.uid()));

CREATE INDEX IF NOT EXISTS idx_pub_about_published ON public_about_content(is_published, deleted_at);

-- -----------------------------------------------------------------------------
-- 5. PUBLIC CONTACT CONTENT
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public_contact_content (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id UUID NOT NULL REFERENCES company_settings(id) ON DELETE CASCADE,
  primary_email TEXT DEFAULT 'contact@kbpenergy.com',
  inquiry_email TEXT DEFAULT 'projects@kbpenergy.com',
  primary_phone TEXT DEFAULT '+91 98610 12345',
  secondary_phone TEXT DEFAULT '+91 674 2345678',
  registered_office_address TEXT DEFAULT 'Plot No. 43, Rangabazar, Bhubaneswar, Khordha, Odisha – 751014, India',
  site_office_address TEXT DEFAULT 'Khordha Industrial Estate, Odisha, India',
  working_hours TEXT DEFAULT 'Monday – Saturday: 9:00 AM – 6:30 PM (IST)',
  google_maps_embed_url TEXT,
  is_published BOOLEAN NOT NULL DEFAULT true,
  published_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  deleted_at TIMESTAMPTZ
);

ALTER TABLE public_contact_content ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public visitors can read published contact content"
  ON public_contact_content FOR SELECT
  TO anon, authenticated
  USING (is_published = true AND deleted_at IS NULL);

CREATE POLICY "Staff members can manage contact content"
  ON public_contact_content FOR ALL
  TO authenticated
  USING (company_id IN (SELECT company_id FROM company_members WHERE user_id = auth.uid()))
  WITH CHECK (company_id IN (SELECT company_id FROM company_members WHERE user_id = auth.uid()));

CREATE INDEX IF NOT EXISTS idx_pub_contact_published ON public_contact_content(is_published, deleted_at);
