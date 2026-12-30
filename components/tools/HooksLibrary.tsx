"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { sendToStudio } from "@/lib/useStored";

type HookCategory = "Contrarian" | "Mistake & lesson" | "Story" | "Numbers & proof" | "List & checklist";

interface HookItem {
  category: HookCategory;
  template: string;
  example: string;
}

const HOOKS: HookItem[] = [
  // Contrarian (11)
  { category: "Contrarian", template: "Everyone says [common advice]. After [time], I stopped doing it.", example: "Everyone says post every day. After six months, I stopped doing it." },
  { category: "Contrarian", template: "Unpopular opinion: [popular habit] hurts more than it helps.", example: "Unpopular opinion: daily standups hurt focus more than they help." },
  { category: "Contrarian", template: "You don’t need [expected tool]. You need [simpler fix].", example: "You don’t need another dashboard. You need one clear metric." },
  { category: "Contrarian", template: "Stop [common action]. Start [better action] instead.", example: "Stop rewriting your whole resume. Start fixing your first two lines." },
  { category: "Contrarian", template: "[Metric/thing] is overrated. [Quiet alternative] wins long term.", example: "Viral posts are overrated. Clear repeatable posts win long term." },
  { category: "Contrarian", template: "Most [role] optimize for [wrong thing]. The best focus on [right thing].", example: "Most teams optimize for speed. The best optimize for clarity." },
  { category: "Contrarian", template: "I used to believe [old belief]. [Event] proved me wrong.", example: "I used to believe long posts always beat short ones. My analytics proved me wrong." },
  { category: "Contrarian", template: "The worst advice in [industry] sounds really smart:", example: "The worst advice in hiring sounds really smart:" },
  { category: "Contrarian", template: "Hot take: [trend] isn’t replacing [skill]. It’s exposing it.", example: "Hot take: AI isn’t replacing clear writers. It’s exposing vague ones." },
  { category: "Contrarian", template: "If [process] takes longer than [time], something is broken.", example: "If your weekly update takes longer than 10 minutes, something is broken." },
  { category: "Contrarian", template: "We didn’t get better by adding [thing]. We got better by removing [thing].", example: "We didn’t get faster by adding a tool. We got faster by cutting two meetings." },

  // Mistake & lesson (11)
  { category: "Mistake & lesson", template: "I made one small mistake with [topic]. It cost me [result].", example: "I made one small mistake in my first launch. It cost us two weeks." },
  { category: "Mistake & lesson", template: "What I wish someone told me before [milestone]:", example: "What I wish someone told me before becoming a manager:" },
  { category: "Mistake & lesson", template: "Nobody warned me about the hardest part of [role/goal].", example: "Nobody warned me about the hardest part of switching careers." },
  { category: "Mistake & lesson", template: "I wasted [time] doing [wrong habit] before learning this.", example: "I wasted three months tweaking fonts before writing my first post." },
  { category: "Mistake & lesson", template: "The biggest trap for [audience] right now:", example: "The biggest trap for new designers right now:" },
  { category: "Mistake & lesson", template: "My first attempt at [project] flopped. Here is what I changed.", example: "My first carousel barely got 300 views. Here is what I changed." },
  { category: "Mistake & lesson", template: "Don’t copy my [old mistake]. Do this from day one.", example: "Don’t copy my messy onboarding doc. Do this from day one." },
  { category: "Mistake & lesson", template: "I broke [thing] in front of [audience]. Best lesson all year.", example: "I broke our live demo in front of 40 people. Best lesson all year." },
  { category: "Mistake & lesson", template: "Three signs your [system/draft] isn’t working yet:", example: "Three signs your LinkedIn headline isn’t working yet:" },
  { category: "Mistake & lesson", template: "I asked [person/team] what we should stop doing. Their answer stung.", example: "I asked my team which meeting we should cancel. Their answer stung." },
  { category: "Mistake & lesson", template: "If I had to start over in [field] tomorrow, I’d skip [step].", example: "If I had to learn product design tomorrow, I’d skip 90% of the courses." },

  // Story (10)
  { category: "Story", template: "Last [day], a [person] asked me a question I couldn’t shake.", example: "Last Tuesday, a junior dev asked me a question I couldn’t shake." },
  { category: "Story", template: "Two years ago I was [before state]. Yesterday [after moment].", example: "Two years ago I dreaded hitting publish. Yesterday someone messaged about a post." },
  { category: "Story", template: "I rewrote [single thing] [number] times before it clicked.", example: "I rewrote one headline 12 times before it finally clicked." },
  { category: "Story", template: "One sentence from [mentor/client] changed how I work:", example: "One sentence from my first manager changed how I run reviews:" },
  { category: "Story", template: "I almost didn’t send [message/post]. Glad I did.", example: "I almost deleted this draft at 11pm. Glad I didn’t." },
  { category: "Story", template: "Here is the exact conversation that led to [outcome]:", example: "Here is the exact 4-line DM that turned into a new project:" },
  { category: "Story", template: "At [time], [surprising thing] happened during our [event].", example: "Five minutes into our Friday review, everyone went quiet." },
  { category: "Story", template: "A [customer/reader] taught me something better than any book.", example: "A reader comment taught me more than three marketing books." },
  { category: "Story", template: "I tried [experiment] for [duration]. Here is the honest update.", example: "I tried silent meeting notes for 30 days. Here is the honest update." },
  { category: "Story", template: "Nobody clapped when we fixed [boring problem]. That’s when it mattered.", example: "Nobody clapped when we cleaned up our naming system. Then shipping doubled." },

  // Numbers & proof (10)
  { category: "Numbers & proof", template: "Our [process] went from [before] to [after]. Here is the fix.", example: "Our Monday meeting went from 60 minutes to 20. Here is the fix." },
  { category: "Numbers & proof", template: "I analyzed [number] [items]. One pattern kept showing up.", example: "I reviewed 40 hiring posts. One missing line killed replies." },
  { category: "Numbers & proof", template: "[Number] minutes of [habit] saved us [bigger number] every week.", example: "15 minutes of Friday writing saved us 4 hours every week." },
  { category: "Numbers & proof", template: "From [start number] to [end number] in [timeframe]. Zero [shortcut].", example: "From 2 drafts a month to 3 a week in 30 days. Zero automation." },
  { category: "Numbers & proof", template: "I tested [Option A] vs [Option B] across [count] tries.", example: "I tested plain hooks vs bold hooks across 20 posts." },
  { category: "Numbers & proof", template: "The [percentage/number] rule I use for [task]:", example: "The 80-character rule I use for every opening line:" },
  { category: "Numbers & proof", template: "[Number] things took me [years] to learn. Steal them in [seconds].", example: "5 lessons that took me 4 years to learn. Read them in 40 seconds." },
  { category: "Numbers & proof", template: "Before: [rough metric]. After [simple change]: [new metric].", example: "Before: 1,200 impressions. After rewriting line one: 4,800." },
  { category: "Numbers & proof", template: "I cut [thing] by [amount] without losing [important quality].", example: "I cut my draft length by a third without losing the point." },
  { category: "Numbers & proof", template: "One [change] gave us [concrete result] in [short time].", example: "One clear call to action doubled our applicant replies in a week." },

  // List & checklist (10)
  { category: "List & checklist", template: "Simple [topic] in [number] steps:", example: "Simple weekly LinkedIn routine in 4 steps:" },
  { category: "List & checklist", template: "[Number] quiet signs of a great [role/team]:", example: "5 quiet signs of a great engineering team:" },
  { category: "List & checklist", template: "Before you hit publish, check these [number] lines:", example: "Before you hit publish, check these 4 lines:" },
  { category: "List & checklist", template: "The [number]-minute checklist I run on every [deliverable]:", example: "The 2-minute checklist I run on every LinkedIn post:" },
  { category: "List & checklist", template: "Skip [noisy list]. Focus on these [number] basics:", example: "Skip growth hacks. Focus on these 3 basics:" },
  { category: "List & checklist", template: "[Number] questions to answer before writing about [topic]:", example: "5 questions to answer before writing your About section:" },
  { category: "List & checklist", template: "If I were coaching a new [role], I’d hand them this list:", example: "If I were coaching a new PM, I’d hand them this list:" },
  { category: "List & checklist", template: "Tiny upgrades that make any [thing] feel sharper:", example: "Tiny upgrades that make any LinkedIn carousel feel sharper:" },
  { category: "List & checklist", template: "[Number] phrases I delete from every draft before posting:", example: "6 phrases I delete from every draft before posting:" },
  { category: "List & checklist", template: "Bookmark this for the next time you feel stuck on [task]:", example: "Bookmark this for the next time you stare at a blank post box:" },
];

const CATEGORIES: ("All" | HookCategory)[] = [
  "All",
  "Contrarian",
  "Mistake & lesson",
  "Story",
  "Numbers & proof",
  "List & checklist",
];

export function HooksLibrary() {
  const router = useRouter();
  const [category, setCategory] = useState<"All" | HookCategory>("All");
  const [query, setQuery] = useState("");
  const [mode, setMode] = useState<"example" | "template">("example");

  const q = query.trim().toLowerCase();
  const visible = HOOKS.filter((item) => {
    const catOk = category === "All" || item.category === category;
    const qOk =
      !q ||
      item.template.toLowerCase().includes(q) ||
      item.example.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q);
    return catOk && qOk;
  });

  function useInStudio(text: string) {
    sendToStudio(`${text}\n\n`);
    router.push("/studio");
  }

  return (
    <section className="page band">
      <h1>Hook swipe library</h1>
      <p className="lead">
        {HOOKS.length} proven opening-line templates with zero API key needed. Search, copy, or open straight inside Post Studio.
      </p>

      <div className="tool-controls">
        <label>
          Search hooks
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by keyword (e.g. meeting, mistake, checklist)…"
          />
        </label>
        <div>
          <span className="field-label">Show</span>
          <div className="seg" role="group" aria-label="Hook display mode">
            <button type="button" aria-pressed={mode === "example"} onClick={() => setMode("example")}>
              Examples
            </button>
            <button type="button" aria-pressed={mode === "template"} onClick={() => setMode("template")}>
              Fill-in templates
            </button>
          </div>
        </div>
      </div>

      <div className="cat-tabs" role="tablist" aria-label="Hook categories">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            type="button"
            role="tab"
            aria-selected={category === cat}
            className={category === cat ? "cat-tab on" : "cat-tab"}
            onClick={() => setCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      <p className="note">{visible.length} {visible.length === 1 ? "hook" : "hooks"} shown</p>

      <div className="hook-grid gap-top">
        {visible.map((item) => {
          const shown = mode === "example" ? item.example : item.template;
          return (
            <article key={item.template} className="hook-card">
              <span className="tag">{item.category}</span>
              <p>{shown}</p>
              <div className="row">
                <CopyButton text={shown} label="Copy" />
                <button type="button" className="btn line mini-btn" onClick={() => useInStudio(shown)}>
                  Use in Studio
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
