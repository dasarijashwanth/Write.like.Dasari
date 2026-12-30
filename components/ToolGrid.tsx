import Link from "next/link";

const TOOLS = [
  { href: "/studio", name: "Text formatter", text: "Eight letter styles, lists and symbols.", art: "𝗕 𝘐 𝚖" },
  { href: "/studio", name: "Post preview", text: "See the fold on phone and desktop.", art: "First line…\nmore" },
  { href: "/generate/post", name: "Post generator", text: "A full draft from a topic and a tone.", art: "Topic → post" },
  { href: "/generate/hooks", name: "Hook generator", text: "Six opening lines to choose from.", art: "“Wait, what?”" },
  { href: "/carousel", name: "Carousel maker", text: "Editable slides and a PDF export.", art: "Swipe →" },
  { href: "/generate/headlines", name: "Headline generator", text: "Say what you do in 220 characters.", art: "I help…" },
  { href: "/generate/hashtags", name: "Hashtag generator", text: "Relevant tags, broad to specific.", art: "#one #two" },
  { href: "/counter", name: "Character counter", text: "Every field limit, side by side.", art: "1,204 / 3,000" },
  { href: "/video", name: "Video downloader", text: "Coming later, for clips you have the rights to.", art: "↓ mp4" },
];

export function ToolGrid() {
  return (
    <div className="tools">
      {TOOLS.map((tool) => (
        <Link key={tool.name} href={tool.href}>
          <div aria-hidden="true"><span>{tool.art}</span></div>
          <h3>{tool.name}</h3>
          <p>{tool.text}</p>
        </Link>
      ))}
    </div>
  );
}
