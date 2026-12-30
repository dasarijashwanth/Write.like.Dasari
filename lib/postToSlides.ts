import { newId } from "@/lib/slides";
import type { Slide } from "@/lib/slides";
import { plainText } from "@/lib/unicode";

/** Converts a finished LinkedIn post into editable 4:5 carousel slides. */
export function postToSlides(raw: string): Slide[] {
  const cleaned = plainText(raw.replace(/[\u2800\u200B]/g, ""))
    .split("\n")
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith("#"));

  if (cleaned.length === 0) {
    return [{ id: newId(), title: "Start with a clear idea", body: "Add text in Studio and click Turn into carousel." }];
  }

  const hook = cleaned[0].slice(0, 68);
  const rest = cleaned.slice(1);

  if (rest.length === 0) {
    return [{ id: newId(), title: hook, body: "Swipe to read the rest." }];
  }

  const slides: Slide[] = [
    { id: newId(), title: hook, body: rest[0].length <= 120 ? rest[0] : "Swipe through the breakdown." },
  ];

  const startAt = rest[0].length <= 120 && rest.length > 1 ? 1 : 0;
  const remaining = rest.slice(startAt);

  for (let i = 0; i < remaining.length && slides.length < 8; i++) {
    const line = remaining[i];
    const cleanBullet = line.replace(/^(?:•|→|✓|-|\d+\.)\s+/, "");
    const next = remaining[i + 1];
    if (cleanBullet.length <= 44 && next && next.length <= 140) {
      slides.push({
        id: newId(),
        title: cleanBullet,
        body: next.replace(/^(?:•|→|✓|-|\d+\.)\s+/, ""),
      });
      i += 1;
    } else {
      const label = i === remaining.length - 1 ? "Takeaway" : `Point ${slides.length}`;
      slides.push({ id: newId(), title: label, body: cleanBullet.slice(0, 140) });
    }
  }

  return slides;
}
