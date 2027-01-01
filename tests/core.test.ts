import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cleanPastedText, formatForLinkedIn, getTextStats, LINKEDIN_SPACER, plainText, toggleStyle } from "../lib/unicode.ts";
import { applyMyStyle, DEFAULT_MY_STYLE } from "../lib/myStyle.ts";
import { analyzeSlop, humanizeDraft, quickHumanize } from "../lib/slopDetector.ts";
import { generateHashtags } from "../lib/hashtags.ts";

describe("formatForLinkedIn", () => {
  it("normalizes CRLF and replaces interior blank lines with Braille spacer", () => {
    const input = "Line one\r\n\r\nLine two\r\n\r\n\r\nLine three";
    const result = formatForLinkedIn(input);
    assert.equal(result, `Line one\n${LINKEDIN_SPACER}\nLine two\n${LINKEDIN_SPACER}\n${LINKEDIN_SPACER}\nLine three`);
  });

  it("trims outer blank lines and trailing spaces while preserving indentation", () => {
    assert.equal(formatForLinkedIn("\n\n  Hello world  \n\n"), "  Hello world");
    assert.equal(formatForLinkedIn("   \n\n  "), "");
  });
});

describe("getTextStats", () => {
  it("matches LinkedIn UTF-16 count and tracks styled Unicode extra length", () => {
    const bold = toggleStyle("Hi", "bold");
    const stats = getTextStats(bold);
    assert.equal(stats.visibleChars, 2);
    assert.equal(stats.linkedInChars, 4);
    assert.equal(stats.styledExtra, 2);
    assert.equal(stats.words, 1);
  });

  it("counts blank-line spacers accurately without inflating word count", () => {
    const formatted = formatForLinkedIn("First line\n\nSecond line");
    const stats = getTextStats(formatted);
    assert.equal(stats.spacers, 1);
    assert.equal(stats.words, 4);
    assert.equal(stats.linkedInChars, formatted.length);
  });
});

describe("toggleStyle & plainText", () => {
  it("toggles bold style on and back off cleanly", () => {
    const styled = toggleStyle("Ship fast", "bold");
    assert.notEqual(styled, "Ship fast");
    assert.equal(plainText(styled), "Ship fast");
    assert.equal(toggleStyle(styled, "bold"), "Ship fast");
  });
});

describe("cleanPastedText", () => {
  it("strips invisible spacers, collapses 3+ blank lines, and cleans extra spaces", () => {
    const messy = `Line one\u2800  \n\n\n\nLine\u00A0\u00A0two\u200B   \n`;
    assert.equal(cleanPastedText(messy), "Line one\n\nLine two");
  });
});

describe("applyMyStyle", () => {
  it("returns raw text unchanged when disabled", () => {
    const raw = "Hook line\n\nBody text";
    assert.equal(applyMyStyle(raw, DEFAULT_MY_STYLE), raw);
  });

  it("formats hook, normalizes bullets, appends multi-line signature and deduplicates tags", () => {
    const raw = "Opening hook\n- First item\n• Second item\n\n#AI";
    const result = applyMyStyle(raw, {
      enabled: true,
      hookStyle: "bold",
      bullet: "→ ",
      signature: "Dasari\nFollow for notes.",
      hashtags: "#AI #Design",
      voiceNote: "",
    });
    assert.ok(result.startsWith(toggleStyle("Opening hook", "bold")));
    assert.ok(result.includes("→ First item"));
    assert.ok(result.includes("→ Second item"));
    assert.ok(result.includes("Dasari\nFollow for notes."));
    assert.equal((result.match(/#AI/gi) ?? []).length, 1);
    assert.ok(result.includes("#Design"));
  });
});

describe("slopDetector", () => {
  it("flags dashes, buzzwords, and canned phrases accurately", () => {
    const slop = "In today's fast-paced world, let's dive in \u2014 unlock seamless synergy with a game-changer! 🚀🔥✨";
    const report = analyzeSlop(slop);
    assert.ok(report.slopScore >= 40);
    assert.ok(report.findings.some((f) => f.id === "dashes"));
    assert.ok(report.findings.some((f) => f.id === "words"));
    assert.ok(report.findings.some((f) => f.id === "phrases"));
  });

  it("gives clean human writing a high human score and strips dashes on cleanup", () => {
    const human = "We cut our Monday call from 60 minutes to 20. Everyone writes three lines on Friday.";
    assert.ok(analyzeSlop(human).humanScore >= 85);
    const cleaned = quickHumanize("One \u2014 two -- three\u200B");
    assert.equal(cleaned, "One, two, three");
  });

  it("humanizes heavy AI slop and sharply lowers the slop score", () => {
    const slop = `In today's fast-paced world, let's dive in to a game-changer that will elevate your workflow \u2014 it's not just about working harder, it's about unlocking seamless synergy. 🚀🔥✨

Here's the thing: most people don't realize how transformative it is to leverage robust frameworks \u2014 let that sink in.

At the end of the day, moving forward means we need to double down on holistic strategies and empower teams to supercharge results. Read that again. 💡👇

Agree? Thoughts?

#AI #Leadership #Synergy #Growth #Mindset #Innovation #Productivity`;
    const res = humanizeDraft(slop);
    assert.ok(res.beforeScore >= 80);
    assert.ok(res.afterScore <= 15, `Expected slop score <= 15, got ${res.afterScore}: ${res.text}`);
    assert.ok(res.changes.length >= 4);
    assert.equal(/[\u2014\u2013]|--/.test(res.text), false);
    assert.equal(/[,;:](?:\n|$)/.test(res.text), false, `Found trailing comma/colon: ${res.text}`);
    assert.ok(!/let that sink in|read that again|agree\?/i.test(res.text));
  });
});

describe("generateHashtags", () => {
  it("extracts keywords and returns 20 unique hashtags ready to copy", () => {
    const post = "We built a live dashboard to replace weekly spreadsheet reporting for product design teams.";
    const res = generateHashtags(post);
    assert.equal(res.all.length, 20);
    assert.equal(new Set(res.all.map((t) => t.toLowerCase())).size, 20);
    assert.ok(res.keywords.includes("dashboard"));
    assert.ok(res.all.every((tag) => tag.startsWith("#")));
  });

  it("avoids prepositions, verbs, adjectives, contractions, and smashed bigrams", () => {
    const wrappedPost = `What's your word of the year?
Happy commenting and cheering on everyone's reactions!
Big surprise in my LinkedIn wrapped. Thank you for reading my posts. Swipe to see the data.`;
    const res = generateHashtags(wrappedPost);
    assert.equal(res.all.length, 20);
    const lower = new Set(res.all.map((t) => t.toLowerCase()));
    const banned = [
      "#of", "#word", "#wordof", "#happy", "#ofhappy", "#happycommenting",
      "#commenting", "#reactions", "#surprise", "#cheering", "#wrapped",
      "#reading", "#posts", "#thank", "#swipe", "#whats",
    ];
    for (const bad of banned) {
      assert.equal(lower.has(bad), false, `Unexpected junk hashtag: ${bad}`);
    }
    assert.ok(lower.has("#yearinreview"));
    assert.ok(lower.has("#linkedincommunity") || lower.has("#linkedin"));
    assert.ok(lower.has("#dataanalytics"));
    assert.equal(res.keywords.includes("of"), false);
    assert.equal(res.keywords.includes("happy"), false);
    assert.equal(res.keywords.includes("whats"), false);
  });
});
