import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { cleanPastedText, formatForLinkedIn, getTextStats, LINKEDIN_SPACER, plainText, toggleStyle } from "../lib/unicode.ts";
import { applyMyStyle, DEFAULT_MY_STYLE } from "../lib/myStyle.ts";
import { analyzeSlop, quickHumanize } from "../lib/slopDetector.ts";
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
});

describe("generateHashtags", () => {
  it("extracts keywords and returns grouped broad, niche, specific, and recommended hashtags", () => {
    const post = "We built a live dashboard to replace weekly spreadsheet reporting for product design teams.";
    const res = generateHashtags(post);
    assert.equal(res.broad.length, 3);
    assert.equal(res.niche.length, 3);
    assert.equal(res.specific.length, 3);
    assert.ok(res.recommended.length >= 3);
    assert.ok(res.keywords.includes("dashboard"));
    assert.ok(res.recommended.every((tag) => tag.startsWith("#")));
  });
});
