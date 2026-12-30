export type GeneratorId = "post" | "hooks" | "headlines" | "about" | "hashtags";

export interface Field {
  id: string;
  label: string;
  value: string;
  kind: "input" | "area" | "select";
  options?: string[];
  required?: boolean;
}

export interface Generator {
  id: GeneratorId;
  title: string;
  intro: string;
  resultTitle: string;
  fields: Field[];
  /** Shown until the visitor generates their own. */
  examples: string[];
}

export const GENERATORS: Record<GeneratorId, Generator> = {
  post: {
    id: "post",
    title: "Post generator",
    intro: "Give it the point you want to make. It drafts, you add the details only you know.",
    resultTitle: "Your draft",
    fields: [
      { id: "topic", label: "What is the post about?", kind: "area", required: true, value: "Why we stopped doing hour-long Monday meetings" },
      { id: "tone", label: "Tone", kind: "select", value: "Straightforward", options: ["Straightforward", "Warm", "Opinionated", "Teaching"] },
      { id: "length", label: "Length", kind: "select", value: "Medium", options: ["Short", "Medium", "Long"] },
    ],
    examples: [
      "Our Monday meeting took an hour and decided nothing.\n\nSo we tried something small. Everyone writes three lines on Friday. On Monday we read in silence, then talk only about what is stuck.\n\nThe first week felt strange. By [week number], nobody wanted the old version back.\n\nWhat meeting would your team not miss?",
    ],
  },
  hooks: {
    id: "hooks",
    title: "Hook generator",
    intro: "The first line decides whether anyone sees the second. Get six and pick one.",
    resultTitle: "Opening lines",
    fields: [
      { id: "topic", label: "What is the post about?", kind: "area", required: true, value: "Switching careers into data science" },
      { id: "audience", label: "Who should stop scrolling?", kind: "input", value: "People thinking about a career change" },
    ],
    examples: [
      "I applied to data jobs with no data on my CV.",
      "The course was the easy part.",
      "Nobody asked about my certificate. They asked about this.",
      "Changing careers cost me one thing I didn’t expect.",
      "You don’t need to start over. You need to translate.",
      "My old job turned out to be my best portfolio piece.",
    ],
  },
  headlines: {
    id: "headlines",
    title: "Headline generator",
    intro: "Tell people what you do and who it helps, inside 220 characters.",
    resultTitle: "Headlines",
    fields: [
      { id: "role", label: "Your role", kind: "input", required: true, value: "AI Engineer" },
      { id: "helps", label: "Who do you help, and with what?", kind: "area", value: "Product and marketing teams, by automating repetitive work" },
      { id: "proof", label: "Proof or speciality (optional)", kind: "input", value: "" },
    ],
    examples: [
      "AI Engineer | I automate the repetitive work product and marketing teams dread",
      "I build internal AI tools that give product and marketing teams their week back",
      "AI Engineer for product and marketing: dashboards, automations, fewer spreadsheets",
    ],
  },
  about: {
    id: "about",
    title: "About me writer",
    intro: "Draft a clear LinkedIn About section or Company page overview inside the 2,600-character limit.",
    resultTitle: "About drafts",
    fields: [
      { id: "mode", label: "Writing for", kind: "select", value: "Personal profile", options: ["Personal profile", "Company page"] },
      { id: "role", label: "Role or company focus", kind: "input", required: true, value: "Product Designer & Design Systems Lead" },
      { id: "audience", label: "Who should read this?", kind: "input", value: "Hiring managers and startup founders" },
      { id: "story", label: "What you build, solve, or care about", kind: "area", required: true, value: "Helping early-stage teams turn messy workflows into calm, usable products. I care about shipping fast without breaking consistency." },
      { id: "proof", label: "Results or proof (optional)", kind: "input", value: "" },
      { id: "cta", label: "Closing call to action (optional)", kind: "input", value: "Always glad to chat about design systems or early product teams." },
    ],
    examples: [
      "Most early-stage products don’t need more features. They need the existing ones to feel obvious.\n\nI work as a Product Designer & Design Systems Lead, helping hiring managers and startup founders turn messy workflows into calm, usable software.\n\nWhat I focus on:\n→ Untangling complex flows into screens people understand on the first try\n→ Building lightweight design systems that let teams ship faster without drift\n→ Working closely with engineers so the shipped build matches the intent\n\nEarlier work includes [add a concrete outcome, metric, or project].\n\nAlways glad to chat about design systems or early product teams.",
      "Good design shows up when a user stops asking what a button does.\n\nAs a Product Designer & Design Systems Lead, I partner with teams to replace cluttered workflows with clear patterns they can actually maintain as they grow.\n\nIf you’re building something ambitious and want the product to feel steady and simple, reach out here. [Add email or link if you want one.]",
    ],
  },
  hashtags: {
    id: "hashtags",
    title: "Hashtag generator",
    intro: "Paste the post. Tags are suggested by topic, not by live reach data.",
    resultTitle: "Suggested tags",
    fields: [
      { id: "topic", label: "Your post", kind: "area", required: true, value: "Three things I learned moving our reporting from spreadsheets to a live dashboard" },
    ],
    examples: [
      "#Data #Productivity #Business",
      "#DataAnalytics #Dashboards #Reporting",
      "#SpreadsheetToDashboard #OperationsReporting #InternalTools",
    ],
  },
};

export function isGeneratorId(value: string): value is GeneratorId {
  return Object.hasOwn(GENERATORS, value);
}
