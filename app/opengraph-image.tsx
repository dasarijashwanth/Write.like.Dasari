import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export const alt = "WriteLikeDasari: Free LinkedIn writing, formatting, and planning tools";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 84px",
          background: "linear-gradient(135deg, #ffd5b5 0%, #fdeee2 55%, #fffaf6 100%)",
          color: "#3b2420",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "10px", fontSize: "38px", fontWeight: 800 }}>
          <span style={{ background: "#ffd866", padding: "6px 18px", borderRadius: "10px" }}>
            WriteLike
          </span>
          <span>Dasari</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px", maxWidth: "920px" }}>
          <div style={{ fontSize: "68px", fontWeight: 800, lineHeight: 1.04, letterSpacing: "-0.03em" }}>
            Make your LinkedIn posts worth stopping for
          </div>
          <div style={{ fontSize: "30px", color: "#75574f" }}>
            20 free tools to write, format, preview, package, and measure in one calm workspace.
          </div>
        </div>

        <div style={{ display: "flex", gap: "14px", fontSize: "22px", fontWeight: 700 }}>
          <span style={{ background: "#a83e55", color: "#fff", padding: "10px 22px", borderRadius: "999px" }}>
            Post Studio
          </span>
          <span style={{ background: "#3b2420", color: "#fff", padding: "10px 22px", borderRadius: "999px" }}>
            Carousel PDF
          </span>
          <span style={{ background: "#fff", color: "#3b2420", padding: "10px 22px", borderRadius: "999px", border: "2px solid #ecd6c6" }}>
            Banner PNG
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
