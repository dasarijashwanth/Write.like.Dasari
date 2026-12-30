"use client";
import { useState } from "react";
import { CopyButton } from "@/components/CopyButton";

interface IndustryEntry {
  name: string;
  sector: string;
  keywords: string;
}

const INDUSTRIES: IndustryEntry[] = [
  // Technology & Data
  { name: "Software Development", sector: "Technology", keywords: "saas app web engineering coding dev fullstack backend frontend product" },
  { name: "Technology, Information and Internet", sector: "Technology", keywords: "tech startup ai platform cloud internet digital" },
  { name: "IT Services and IT Consulting", sector: "Technology", keywords: "consulting implementation cloud devops integration systems" },
  { name: "Data Infrastructure and Analytics", sector: "Technology", keywords: "data analytics bi dashboard warehouse sql snowflake dbt" },
  { name: "Computer and Network Security", sector: "Technology", keywords: "cybersecurity security infosec soc pentest zero trust" },
  { name: "Artificial Intelligence and Machine Learning", sector: "Technology", keywords: "ai ml llm machine learning nlp deep learning automation agents" },
  { name: "Computer Games", sector: "Technology", keywords: "gaming game dev unity unreal esports" },
  { name: "Semiconductor Manufacturing", sector: "Technology", keywords: "chips hardware silicon gpu embedded" },
  { name: "Telecommunications", sector: "Technology", keywords: "telecom 5g fiber wireless networking carrier" },

  // Marketing, Design & Media
  { name: "Marketing Services", sector: "Marketing & Media", keywords: "marketing growth demand gen seo performance paid ads brand" },
  { name: "Advertising Services", sector: "Marketing & Media", keywords: "agency creative ads campaigns copywriting" },
  { name: "Design Services", sector: "Marketing & Media", keywords: "design ux ui product designer branding graphic figma" },
  { name: "Public Relations and Communications Services", sector: "Marketing & Media", keywords: "pr comms media relations corporate communications" },
  { name: "Online Audio and Video Media", sector: "Marketing & Media", keywords: "youtube podcast video creator streaming content" },
  { name: "Book and Periodical Publishing", sector: "Marketing & Media", keywords: "author writer newsletter editorial publishing" },
  { name: "Graphic Design", sector: "Marketing & Media", keywords: "illustration typography visual brand identity packaging" },
  { name: "Photography", sector: "Marketing & Media", keywords: "photo studio portrait commercial video" },

  // Consulting & Professional Services
  { name: "Business Consulting and Services", sector: "Consulting & Services", keywords: "management strategy operations advisory transformation" },
  { name: "Professional Training and Coaching", sector: "Consulting & Services", keywords: "coach mentor leadership career executive workshops" },
  { name: "Human Resources Services", sector: "Consulting & Services", keywords: "hr people ops talent culture payroll" },
  { name: "Staffing and Recruiting", sector: "Consulting & Services", keywords: "recruiter hiring talent acquisition headhunter" },
  { name: "Accounting", sector: "Consulting & Services", keywords: "cpa tax audit bookkeeping payroll fractional cfo" },
  { name: "Law Practice", sector: "Consulting & Services", keywords: "lawyer attorney legal counsel contracts compliance" },
  { name: "Research Services", sector: "Consulting & Services", keywords: "market research insights user research ux research analyst" },
  { name: "Events Services", sector: "Consulting & Services", keywords: "conference summit webinar event planning" },

  // Finance & Insurance
  { name: "Financial Services", sector: "Finance", keywords: "fintech wealth advisory payments banking credit" },
  { name: "Banking", sector: "Finance", keywords: "retail commercial corporate bank treasury" },
  { name: "Investment Banking", sector: "Finance", keywords: "m&a capital markets ib deals valuation" },
  { name: "Venture Capital and Private Equity Principals", sector: "Finance", keywords: "vc investor seed series a startup funding pe" },
  { name: "Investment Management", sector: "Finance", keywords: "asset management hedge fund portfolio equity" },
  { name: "Insurance", sector: "Finance", keywords: "insurtech underwriting claims risk broker" },

  // Healthcare & Life Sciences
  { name: "Hospitals and Health Care", sector: "Healthcare", keywords: "health medical clinic patient care nurse doctor" },
  { name: "Wellness and Fitness Services", sector: "Healthcare", keywords: "fitness gym nutrition mental health wellbeing coaching" },
  { name: "Biotechnology Research", sector: "Healthcare", keywords: "biotech genomics lab clinical trials pharma" },
  { name: "Pharmaceutical Manufacturing", sector: "Healthcare", keywords: "pharma drug development regulatory" },
  { name: "Medical Equipment Manufacturing", sector: "Healthcare", keywords: "medtech devices diagnostics hardware" },
  { name: "Mental Health Care", sector: "Healthcare", keywords: "therapy counseling psychology behavioral" },

  // Education & Nonprofit
  { name: "Education Administration Programs", sector: "Education & Nonprofit", keywords: "school edtech university curriculum learning" },
  { name: "E-Learning Providers", sector: "Education & Nonprofit", keywords: "online course cohort bootcamp instructional design" },
  { name: "Higher Education", sector: "Education & Nonprofit", keywords: "university college professor academic research" },
  { name: "Non-profit Organizations", sector: "Education & Nonprofit", keywords: "ngo charity fundraising impact social good foundation" },
  { name: "Civic and Social Organizations", sector: "Education & Nonprofit", keywords: "community association advocacy public policy" },

  // Commerce, Retail & Consumer
  { name: "Retail", sector: "Retail & Consumer", keywords: "ecommerce store dtc merchandising shopify omnichannel" },
  { name: "Consumer Services", sector: "Retail & Consumer", keywords: "local business lifestyle subscription" },
  { name: "Food and Beverage Services", sector: "Retail & Consumer", keywords: "restaurant cafe coffee cpg food hospitality" },
  { name: "Apparel & Fashion", sector: "Retail & Consumer", keywords: "clothing streetwear luxury textile brand" },
  { name: "Cosmetics", sector: "Retail & Consumer", keywords: "beauty skincare personal care dtc" },
  { name: "Hospitality", sector: "Retail & Consumer", keywords: "hotel travel tourism resort lodging" },

  // Real Estate, Construction & Architecture
  { name: "Real Estate", sector: "Real Estate & Build", keywords: "property broker commercial residential proptech" },
  { name: "Construction", sector: "Real Estate & Build", keywords: "builder contractor civil infrastructure site" },
  { name: "Architecture and Planning", sector: "Real Estate & Build", keywords: "architect urban planning interior spatial" },

  // Industry, Energy & Logistics
  { name: "Manufacturing", sector: "Industry & Energy", keywords: "factory industrial hardware robotics supply chain production" },
  { name: "Automotive", sector: "Industry & Energy", keywords: "ev cars mobility fleet vehicles" },
  { name: "Renewable Energy Semiconductor Manufacturing", sector: "Industry & Energy", keywords: "solar wind clean energy climate sustainability" },
  { name: "Environmental Services", sector: "Industry & Energy", keywords: "climate esg carbon recycling sustainability" },
  { name: "Transportation, Logistics, Supply Chain and Storage", sector: "Industry & Energy", keywords: "logistics freight shipping warehouse fulfillment supply chain" },
  { name: "Aviation and Aerospace Component Manufacturing", sector: "Industry & Energy", keywords: "aerospace defense drones space satellites" },

  // Public Sector
  { name: "Government Administration", sector: "Public Sector", keywords: "public sector policy federal state city municipal" },
  { name: "Armed Forces", sector: "Public Sector", keywords: "military veteran defense army navy air force" },
];

const SECTORS = ["All", ...Array.from(new Set(INDUSTRIES.map((i) => i.sector)))];

function scoreMatch(entry: IndustryEntry, query: string): number {
  const q = query.trim().toLowerCase();
  if (!q) return 1;
  const hay = `${entry.name} ${entry.sector} ${entry.keywords}`.toLowerCase();
  if (entry.name.toLowerCase().includes(q)) return 100;
  const tokens = q.split(/\s+/).filter((t) => t.length > 1);
  let score = 0;
  for (const token of tokens) {
    if (entry.name.toLowerCase().includes(token)) score += 10;
    else if (entry.keywords.toLowerCase().includes(token)) score += 6;
    else if (hay.includes(token)) score += 3;
  }
  return score;
}

export function IndustryFinder() {
  const [query, setQuery] = useState("");
  const [sector, setSector] = useState("All");

  const results = INDUSTRIES.filter((entry) => sector === "All" || entry.sector === sector)
    .map((entry) => ({ entry, score: scoreMatch(entry, query) }))
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.entry.name.localeCompare(b.entry.name));

  return (
    <section className="page band">
      <h1>LinkedIn industry finder</h1>
      <p className="lead">
        Describe what you do in plain words or filter by sector to pick the cleanest match for your profile.
      </p>

      <div className="tool-controls">
        <label>
          Describe your work or search keywords
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. AI automation, SaaS design, fractional CFO, veteran leadership…"
          />
        </label>
        <label>
          Sector
          <select value={sector} onChange={(e) => setSector(e.target.value)}>
            {SECTORS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>
      </div>

      <p className="note gap-top">
        Showing {results.length} matching {results.length === 1 ? "industry" : "industries"} across curated LinkedIn categories.
      </p>

      <div className="industry-grid gap-top">
        {results.map(({ entry }) => (
          <article key={entry.name} className="industry-card">
            <div>
              <span className="tag">{entry.sector}</span>
              <h3>{entry.name}</h3>
            </div>
            <CopyButton text={entry.name} label="Copy" />
          </article>
        ))}
        {results.length === 0 && (
          <p className="note">No close match for “{query}”. Try broader words like “software”, “consulting”, or “design”.</p>
        )}
      </div>
    </section>
  );
}
