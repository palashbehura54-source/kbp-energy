"use server";

// =============================================================================
// KBP ENERGY PRIVATE LIMITED — WEBSITE CMS SERVER ACTIONS
// Manage draft / published content and invalidate public cache on changes
// =============================================================================

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import {
  PublicCompanyProfile,
  PublicCompanyWork,
  PublicProjectShowcase,
  PublicAboutContent,
  PublicContactContent,
} from "@/types/cms";

function revalidatePublicPages() {
  try {
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/about");
    revalidatePath("/projects");
    revalidatePath("/contact");
    revalidatePath("/dashboard/website", "layout");
  } catch (err) {
    console.error("Cache revalidation error:", err);
  }
}

async function getAuthenticatedCompanyId() {
  const supabase = createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    throw new Error("Unauthorized. Please log in.");
  }

  const { data: member } = await supabase
    .from("company_members")
    .select("company_id")
    .eq("user_id", user.id)
    .single();

  if (!member?.company_id) {
    throw new Error("No authorized company membership found.");
  }

  return { supabase, companyId: member.company_id, user };
}

// -----------------------------------------------------------------------------
// 1. COMPANY PROFILE ACTIONS
// -----------------------------------------------------------------------------
export async function saveCompanyProfile(profile: Partial<PublicCompanyProfile>) {
  const { supabase, companyId } = await getAuthenticatedCompanyId();

  const payload: any = {
    company_id: companyId,
    company_name: profile.company_name || "KBP ENERGY PRIVATE LIMITED",
    tagline: profile.tagline || null,
    summary: profile.summary || null,
    full_description: profile.full_description || null,
    incorporation_year: profile.incorporation_year || "2017",
    gstin_display: profile.gstin_display || null,
    cin_display: profile.cin_display || null,
    is_published: profile.is_published ?? true,
    published_at: profile.is_published ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };

  if (profile.id) {
    const { error } = await supabase
      .from("public_company_profile")
      .update(payload)
      .eq("id", profile.id)
      .eq("company_id", companyId);

    if (error) throw new Error(`Failed to update profile: ${error.message}`);
  } else {
    const { error } = await supabase.from("public_company_profile").insert([payload]);
    if (error) throw new Error(`Failed to create profile: ${error.message}`);
  }

  revalidatePublicPages();
  return { success: true };
}

// -----------------------------------------------------------------------------
// 2. COMPANY WORKS & SERVICES ACTIONS
// -----------------------------------------------------------------------------
export async function saveCompanyWork(work: Partial<PublicCompanyWork>) {
  const { supabase, companyId } = await getAuthenticatedCompanyId();

  const slug =
    work.slug ||
    (work.title || "work")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

  const payload: any = {
    company_id: companyId,
    title: work.title,
    slug,
    category: work.category || "General Engineering",
    short_summary: work.short_summary,
    full_content: work.full_content || null,
    icon_name: work.icon_name || "Zap",
    image_url: work.image_url || null,
    display_order: Number(work.display_order) || 0,
    is_active: work.is_active ?? true,
    is_published: work.is_published ?? true,
    published_at: work.is_published ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };

  if (work.id) {
    const { error } = await supabase
      .from("public_company_works")
      .update(payload)
      .eq("id", work.id)
      .eq("company_id", companyId);

    if (error) throw new Error(`Failed to update work: ${error.message}`);
  } else {
    const { error } = await supabase.from("public_company_works").insert([payload]);
    if (error) throw new Error(`Failed to create work: ${error.message}`);
  }

  revalidatePublicPages();
  return { success: true };
}

export async function deleteCompanyWork(id: string) {
  const { supabase, companyId } = await getAuthenticatedCompanyId();

  const { error } = await supabase
    .from("public_company_works")
    .update({ deleted_at: new Date().toISOString(), is_published: false })
    .eq("id", id)
    .eq("company_id", companyId);

  if (error) throw new Error(`Failed to delete work: ${error.message}`);

  revalidatePublicPages();
  return { success: true };
}

// -----------------------------------------------------------------------------
// 3. PUBLIC PROJECT SHOWCASE ACTIONS
// -----------------------------------------------------------------------------
export async function saveProjectShowcase(showcase: Partial<PublicProjectShowcase>) {
  const { supabase, companyId } = await getAuthenticatedCompanyId();

  const slug =
    showcase.slug ||
    (showcase.public_title || "project")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)+/g, "");

  const payload: any = {
    company_id: companyId,
    internal_project_id: showcase.internal_project_id || null,
    public_title: showcase.public_title,
    slug,
    category: showcase.category || "Commercial Solar",
    public_location: showcase.public_location || null,
    system_capacity: showcase.system_capacity || null,
    client_industry: showcase.client_industry || null,
    scope_description: showcase.scope_description,
    highlights: showcase.highlights || [],
    cover_image_url: showcase.cover_image_url || null,
    gallery_images: showcase.gallery_images || [],
    completion_date_label: showcase.completion_date_label || null,
    display_order: Number(showcase.display_order) || 0,
    is_featured: showcase.is_featured ?? false,
    is_published: showcase.is_published ?? true,
    published_at: showcase.is_published ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };

  if (showcase.id) {
    const { error } = await supabase
      .from("public_project_showcase")
      .update(payload)
      .eq("id", showcase.id)
      .eq("company_id", companyId);

    if (error) throw new Error(`Failed to update project showcase: ${error.message}`);
  } else {
    const { error } = await supabase.from("public_project_showcase").insert([payload]);
    if (error) throw new Error(`Failed to create project showcase: ${error.message}`);
  }

  revalidatePublicPages();
  return { success: true };
}

export async function deleteProjectShowcase(id: string) {
  const { supabase, companyId } = await getAuthenticatedCompanyId();

  const { error } = await supabase
    .from("public_project_showcase")
    .update({ deleted_at: new Date().toISOString(), is_published: false })
    .eq("id", id)
    .eq("company_id", companyId);

  if (error) throw new Error(`Failed to delete showcase: ${error.message}`);

  revalidatePublicPages();
  return { success: true };
}

// -----------------------------------------------------------------------------
// 4. ABOUT CONTENT ACTIONS
// -----------------------------------------------------------------------------
export async function saveAboutContent(about: Partial<PublicAboutContent>) {
  const { supabase, companyId } = await getAuthenticatedCompanyId();

  const payload: any = {
    company_id: companyId,
    hero_headline: about.hero_headline || null,
    hero_subheadline: about.hero_subheadline || null,
    mission_statement: about.mission_statement || null,
    vision_statement: about.vision_statement || null,
    founder_message: about.founder_message || null,
    company_milestones: about.company_milestones || [],
    leadership_team: about.leadership_team || [],
    is_published: about.is_published ?? true,
    published_at: about.is_published ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };

  if (about.id) {
    const { error } = await supabase
      .from("public_about_content")
      .update(payload)
      .eq("id", about.id)
      .eq("company_id", companyId);

    if (error) throw new Error(`Failed to update about content: ${error.message}`);
  } else {
    const { error } = await supabase.from("public_about_content").insert([payload]);
    if (error) throw new Error(`Failed to create about content: ${error.message}`);
  }

  revalidatePublicPages();
  return { success: true };
}

// -----------------------------------------------------------------------------
// 5. CONTACT CONTENT ACTIONS
// -----------------------------------------------------------------------------
export async function saveContactContent(contact: Partial<PublicContactContent>) {
  const { supabase, companyId } = await getAuthenticatedCompanyId();

  const payload: any = {
    company_id: companyId,
    primary_email: contact.primary_email || null,
    inquiry_email: contact.inquiry_email || null,
    primary_phone: contact.primary_phone || null,
    secondary_phone: contact.secondary_phone || null,
    registered_office_address: contact.registered_office_address || null,
    site_office_address: contact.site_office_address || null,
    working_hours: contact.working_hours || null,
    google_maps_embed_url: contact.google_maps_embed_url || null,
    is_published: contact.is_published ?? true,
    published_at: contact.is_published ? new Date().toISOString() : null,
    updated_at: new Date().toISOString(),
  };

  if (contact.id) {
    const { error } = await supabase
      .from("public_contact_content")
      .update(payload)
      .eq("id", contact.id)
      .eq("company_id", companyId);

    if (error) throw new Error(`Failed to update contact content: ${error.message}`);
  } else {
    const { error } = await supabase.from("public_contact_content").insert([payload]);
    if (error) throw new Error(`Failed to create contact content: ${error.message}`);
  }

  revalidatePublicPages();
  return { success: true };
}
