-- =============================================================================
-- KBP ENERGY PRIVATE LIMITED — WEBSITE CMS SEED DATA
-- Migration: stage8_cms_seed.sql
-- =============================================================================

DO $$
DECLARE
  c UUID := '00000000-0000-0000-0000-000000000001';
  p1 UUID := '22222222-2222-2222-2222-222222222201';
  p2 UUID := '22222222-2222-2222-2222-222222222202';
  p3 UUID := '22222222-2222-2222-2222-222222222203';
BEGIN
  -- 1. Company Profile
  INSERT INTO public_company_profile (
    company_id, company_name, tagline, summary, full_description,
    incorporation_year, gstin_display, cin_display, is_published, published_at
  ) VALUES (
    c,
    'KBP ENERGY PRIVATE LIMITED',
    'Reliable Energy, Electrical & Engineering Solutions',
    'An established engineering and contracting firm based in Bhubaneswar, Odisha. Delivering practical, dependable execution across commercial, industrial, and infrastructure assignments.',
    'KBP ENERGY PRIVATE LIMITED is a registered private engineering and energy contracting company incorporated under the Companies Act, 2013. We specialize in rooftop solar installations, ground-mount power plants, high-tension (HT) electrical substations, and industrial energy maintenance across Odisha and Eastern India.',
    '2017',
    '21AAECK6542P1Z2',
    'U74999OR2017PTC028012',
    true,
    now()
  );

  -- 2. Company Works & Services
  INSERT INTO public_company_works (
    company_id, title, slug, category, short_summary, full_content,
    icon_name, display_order, is_active, is_published, published_at
  ) VALUES
  (
    c,
    'Solar EPC & Rooftop Power',
    'solar-epc-rooftop',
    'Renewable Energy',
    'Turnkey solar photovoltaic installations for commercial, industrial, and institutional rooftops.',
    'End-to-end solar EPC services including shadow analysis, structure design, high-efficiency monocrystalline module procurement, inverter synchronization, net-metering liaisoning, and grid commissioning.',
    'Sun',
    1,
    true,
    true,
    now()
  ),
  (
    c,
    'Ground-Mount Solar Power Plants',
    'ground-mount-solar',
    'Renewable Energy',
    'MW-scale ground-mounted solar power plant engineering, civil foundation, and grid interconnection.',
    'Comprehensive ground-mount solar infrastructure development covering land preparation, pile driving, hot-dip galvanized mounting structures, central inverter stations, and evacuation transmission lines.',
    'Zap',
    2,
    true,
    true,
    now()
  ),
  (
    c,
    'HT Substation & Electrical Transmission',
    'ht-substation-transmission',
    'Electrical Contracting',
    'Installation, testing, and commissioning of 11kV/33kV indoor and outdoor substations.',
    'Design, erection, and statutory inspection of transformers, vacuum circuit breakers (VCB), HT metering cubicles, control panels, and underground HT power cabling networks.',
    'Building2',
    3,
    true,
    true,
    now()
  ),
  (
    c,
    'Industrial Operations & Maintenance (O&M)',
    'industrial-om-services',
    'Operations & Maintenance',
    'Preventive maintenance, thermography inspections, module cleaning, and energy yield optimization.',
    'Scheduled preventive maintenance, string-level monitoring, transformer oil filtration, inverter servicing, and 24/7 breakdown support to guarantee maximum system uptime and plant performance.',
    'ShieldCheck',
    4,
    true,
    true,
    now()
  );

  -- 3. Public Project Showcase (Sanitized public view of achievements - NO FINANCIALS)
  INSERT INTO public_project_showcase (
    company_id, internal_project_id, public_title, slug, category, public_location,
    system_capacity, client_industry, scope_description, highlights, cover_image_url,
    completion_date_label, display_order, is_featured, is_published, published_at
  ) VALUES
  (
    c,
    p1,
    '150 kW Commercial Rooftop Solar Installation',
    '150kw-infocity-commercial-rooftop',
    'Commercial Solar',
    'Infocity Area, Bhubaneswar, Odisha',
    '150 kW DC',
    'Information Technology & Corporate Campus',
    'Complete turnkey EPC installation of 150 kW grid-tied solar rooftop power plant. Equipped with 540W Mono PERC modules, string inverters, and cloud-based generation monitoring.',
    '["540W Mono PERC Modules", "Grid-tied Inverters", "Aluminium Walkways & Lifelines", "Zero Export Controller"]'::jsonb,
    'https://images.unsplash.com/photo-1509391365360-2e959784a276?auto=format&fit=crop&w=1000&q=80',
    'Commissioned 2026',
    1,
    true,
    true,
    now()
  ),
  (
    c,
    p2,
    '500 kW Ground-Mounted Industrial Solar Plant',
    '500kw-khordha-ground-mount-solar',
    'Industrial Solar',
    'Khordha Industrial Zone, Odisha',
    '500 kW DC',
    'Heavy Manufacturing & Fabrication Industry',
    'Engineering, procurement, and construction of a 500 kW ground-mounted captive solar installation to offset high peak power demand and reduce industrial carbon footprint.',
    '["Hot-Dip Galvanized Pile Structures", "Central Evacuation Yard", "LT Panel Integration", "SCADA Monitoring"]'::jsonb,
    'https://images.unsplash.com/photo-1497440001374-f26997328c1b?auto=format&fit=crop&w=1000&q=80',
    'Commissioned 2026',
    2,
    true,
    true,
    now()
  ),
  (
    c,
    p3,
    '33kV Substation & HT Cabling Infrastructure',
    '33kv-substation-ht-cabling',
    'Substation Infrastructure',
    'Bhubaneswar Peripheral Infrastructure, Odisha',
    '33kV / 11kV Substation',
    'Power Utility & Infrastructure Development',
    'Turnkey erection, testing, and commissioning of 33kV switchyard, vacuum circuit breakers (VCB), and underground armoured HT power cable laying with statutory electrical approvals.',
    '["33kV Vacuum Circuit Breakers", "Underground HT Trenching", "Transformer Yard", "Statutory CEA Inspection"]'::jsonb,
    'https://images.unsplash.com/photo-1473341304170-971dccb5ac1e?auto=format&fit=crop&w=1000&q=80',
    'Target Q4 2026',
    3,
    true,
    true,
    now()
  );

  -- 4. About Content
  INSERT INTO public_about_content (
    company_id, hero_headline, hero_subheadline, mission_statement, vision_statement,
    founder_message, company_milestones, leadership_team, is_published, published_at
  ) VALUES (
    c,
    'Engineering & Energy Infrastructure Specialists',
    'Delivering quality, reliability, and engineering execution across Odisha and Eastern India.',
    'To deliver reliable, high-efficiency solar and electrical infrastructure solutions that empower industries and communities to transition towards dependable, clean power.',
    'To be the most trusted engineering and energy contracting partner in Eastern India, recognized for uncompromised engineering safety and execution excellence.',
    'At KBP ENERGY PRIVATE LIMITED, our approach centers around practical engineering, technical rigor, and honest client communication. Every kilowatt of solar capacity and every kilometre of electrical line we build is executed with long-term reliability in mind.',
    '[
      {"year": "2017", "title": "Company Incorporation", "description": "Incorporated under the Companies Act, 2013 with headquarters in Bhubaneswar, Odisha."},
      {"year": "2020", "title": "Expansion into Solar EPC", "description": "Expanded commercial operations into commercial and industrial solar photovoltaic installations."},
      {"year": "2023", "title": "Substation Contracting", "description": "Licensed execution of HT electrical substations and industrial power distribution."},
      {"year": "2026", "title": "Statewide Deployment", "description": "Operating active project deployments across Bhubaneswar, Khordha, and industrial corridors."}
    ]'::jsonb,
    '[
      {"name": "Technical Leadership Team", "role": "Project & Engineering Direction", "bio": "Over 15+ combined years of power sector engineering, project management, and grid commissioning experience."}
    ]'::jsonb,
    true,
    now()
  );

  -- 5. Contact Content
  INSERT INTO public_contact_content (
    company_id, primary_email, inquiry_email, primary_phone, secondary_phone,
    registered_office_address, site_office_address, working_hours, is_published, published_at
  ) VALUES (
    c,
    'contact@kbpenergy.com',
    'projects@kbpenergy.com',
    '+91 98610 12345',
    '+91 674 2345678',
    'Plot No. 43, Rangabazar, Bhubaneswar, Khordha, Odisha – 751014, India',
    'Khordha Industrial Estate, Odisha, India',
    'Monday – Saturday: 9:00 AM – 6:30 PM (IST)',
    true,
    now()
  );

END $$;
