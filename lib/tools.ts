export type ToolCategoryId =
  | "writing"
  | "profile"
  | "strategy"
  | "visuals"
  | "analytics";

export interface ToolCategory {
  id: ToolCategoryId;
  label: string;
  description: string;
}

export interface ToolItem {
  href: string;
  name: string;
  text: string;
  art: string;
  category: ToolCategoryId;
  source?: "AuthoredUp" | "LinkedIn Makeover";
  ai?: "required" | "optional";
  featured?: boolean;
}

export const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: "writing",
    label: "Writing & formatting",
    description: "Draft, shape, and polish posts before you hit paste.",
  },
  {
    id: "profile",
    label: "Profile & branding",
    description: "Clarify who you are, how you lead, and how your profile reads.",
  },
  {
    id: "strategy",
    label: "Strategy & planning",
    description: "Plan when and what to post, and audit key posts before publishing.",
  },
  {
    id: "visuals",
    label: "Visuals & packaging",
    description: "Build carousels, check image dimensions, and package posts.",
  },
  {
    id: "analytics",
    label: "Analytics & benchmarks",
    description: "Measure post performance and compare against benchmarks.",
  },
];

export const ALL_TOOLS: ToolItem[] = [
  // Writing & formatting
  {
    href: "/studio",
    name: "Text formatter",
    text: "Eight letter styles, lists and symbols.",
    art: "𝗕 𝘐 𝚖",
    category: "writing",
    source: "AuthoredUp",
    ai: "optional",
    featured: true,
  },
  {
    href: "/studio",
    name: "Post preview",
    text: "See the fold on phone and desktop.",
    art: "First line…\nmore",
    category: "writing",
    source: "AuthoredUp",
    featured: true,
  },
  {
    href: "/tools/staircase",
    name: "Text staircase",
    text: "Reorder lines into ascending, descending or pyramid shape.",
    art: "Short\nLonger\nLongest line",
    category: "writing",
    source: "AuthoredUp",
  },
  {
    href: "/generate/post",
    name: "Post generator",
    text: "A full draft from a topic and a tone.",
    art: "Topic → post",
    category: "writing",
    ai: "required",
    featured: true,
  },
  {
    href: "/generate/hooks",
    name: "Hook generator",
    text: "Six opening lines to choose from.",
    art: "“Wait, what?”",
    category: "writing",
    ai: "required",
    featured: true,
  },
  {
    href: "/tools/hooks-library",
    name: "Hook swipe library",
    text: "52 proven opening-line templates with zero API key.",
    art: "52 hooks\nready",
    category: "writing",
  },
  {
    href: "/generate/hashtags",
    name: "Hashtag generator",
    text: "Relevant tags, broad to specific.",
    art: "#one #two",
    category: "writing",
    ai: "required",
    featured: true,
  },
  {
    href: "/counter",
    name: "Character counter",
    text: "Every field limit, side by side.",
    art: "1,204 / 3,000",
    category: "writing",
    source: "AuthoredUp",
    featured: true,
  },

  // Profile & branding
  {
    href: "/generate/headlines",
    name: "Headline generator",
    text: "Say what you do in 220 characters.",
    art: "I help…",
    category: "profile",
    source: "AuthoredUp",
    ai: "required",
    featured: true,
  },
  {
    href: "/generate/about",
    name: "About me writer",
    text: "Draft an About section or company page description.",
    art: "About\n2,600 chars",
    category: "profile",
    source: "AuthoredUp",
    ai: "required",
  },
  {
    href: "/tools/industry-finder",
    name: "Industry finder",
    text: "Describe what you do to match the right LinkedIn industry.",
    art: "Role →\nIndustry",
    category: "profile",
    source: "AuthoredUp",
  },
  {
    href: "/tools/banners",
    name: "Background banner library",
    text: "Customize and export 1584 × 396 LinkedIn banners.",
    art: "1584 × 396\nBanner",
    category: "profile",
    source: "LinkedIn Makeover",
  },
  {
    href: "/tools/archetype",
    name: "Leadership archetype quiz",
    text: "Discover how you work, lead, and sound on LinkedIn.",
    art: "How you\nwork",
    category: "profile",
    source: "LinkedIn Makeover",
  },
  {
    href: "/tools/brand-assessment",
    name: "Personal brand assessment",
    text: "Score your personal brand across five core pillars.",
    art: "82 / 100\nScore",
    category: "profile",
    source: "LinkedIn Makeover",
  },
  {
    href: "/tools/starter-kit",
    name: "7-day brand starter kit",
    text: "A practical daily checklist to sharpen your presence.",
    art: "Day 1 → 7",
    category: "profile",
    source: "LinkedIn Makeover",
  },

  // Strategy & planning
  {
    href: "/tools/best-times",
    name: "Best times to post",
    text: "Find high-engagement posting windows by audience and timezone.",
    art: "Tue · Thu\n09:00",
    category: "strategy",
    source: "AuthoredUp",
  },
  {
    href: "/tools/content-planner",
    name: "Weekly content mix planner",
    text: "Pick a goal and time budget to get a weekly posting plan.",
    art: "Mon · Wed\nFri mix",
    category: "strategy",
    source: "AuthoredUp",
  },
  {
    href: "/tools/hiring-audit",
    name: "Hiring post audit",
    text: "Score a job post across 7 elements that drive applications.",
    art: "7 / 7\nAudit",
    category: "strategy",
    source: "AuthoredUp",
  },

  // Visuals & packaging
  {
    href: "/carousel",
    name: "Carousel maker",
    text: "Editable slides and a PDF export.",
    art: "Swipe →",
    category: "visuals",
    ai: "optional",
    featured: true,
  },
  {
    href: "/tools/image-sizes",
    name: "Image size checker",
    text: "Drop an image or type dimensions to check LinkedIn specs.",
    art: "1200 × 627\nCheck",
    category: "visuals",
    source: "AuthoredUp",
  },
  {
    href: "/video",
    name: "Video downloader",
    text: "Coming later, for clips you have the rights to.",
    art: "↓ mp4",
    category: "visuals",
    featured: true,
  },

  // Analytics & benchmarks
  {
    href: "/tools/engagement",
    name: "Engagement rate calculator",
    text: "Enter post stats to see your rate against benchmarks.",
    art: "4.2%\nER",
    category: "analytics",
    source: "AuthoredUp",
  },
  {
    href: "/tools/company-benchmark",
    name: "Company page benchmark",
    text: "Compare company post stats to pages of similar size.",
    art: "Page\nvs tier",
    category: "analytics",
    source: "AuthoredUp",
  },
];
