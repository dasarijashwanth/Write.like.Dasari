"use client";
import { useState } from "react";
import type { ChangeEvent, DragEvent } from "react";

interface Spec {
  id: string;
  label: string;
  width: number;
  height: number;
  note: string;
}

const SPECS: Spec[] = [
  { id: "feed-sq", label: "Feed post (square)", width: 1080, height: 1080, note: "Safe default on both mobile and desktop." },
  { id: "feed-port", label: "Feed post (portrait 4:5)", width: 1080, height: 1350, note: "Takes more vertical space on mobile feeds." },
  { id: "feed-land", label: "Feed post / link share (landscape)", width: 1200, height: 627, note: "Standard 1.91:1 ratio for shared articles and wide graphics." },
  { id: "carousel", label: "Carousel / PDF slide (4:5)", width: 1080, height: 1350, note: "Crisp swipeable reading size on mobile." },
  { id: "banner", label: "Personal profile banner", width: 1584, height: 396, note: "4:1 ratio. Keep text right-aligned away from your avatar." },
  { id: "avatar", label: "Personal profile photo", width: 400, height: 400, note: "1:1 square; 800 × 800 recommended for sharpness." },
  { id: "co-logo", label: "Company logo", width: 300, height: 300, note: "1:1 square mark shown across posts and search." },
  { id: "co-cover", label: "Company page cover", width: 1128, height: 191, note: "Wide panoramic header (~5.9:1)." },
];

export function ImageSizeChecker() {
  const [width, setWidth] = useState("1080");
  const [height, setHeight] = useState("1350");
  const [specId, setSpecId] = useState("carousel");
  const [fileName, setFileName] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const spec = SPECS.find((s) => s.id === specId) ?? SPECS[0];
  const w = Math.max(0, Number(width) || 0);
  const h = Math.max(0, Number(height) || 0);
  const actualRatio = h > 0 ? w / h : 0;
  const targetRatio = spec.width / spec.height;
  const ratioDiff = targetRatio > 0 ? Math.abs(actualRatio - targetRatio) / targetRatio : 1;

  const sizeOk = w >= spec.width && h >= spec.height;
  const ratioOk = ratioDiff <= 0.04;

  function inspectFile(file: File | undefined) {
    if (!file || !file.type.startsWith("image/")) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      setWidth(String(img.naturalWidth));
      setHeight(String(img.naturalHeight));
      setFileName(file.name);
      setPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
    };
    img.src = url;
  }

  function onFileChange(e: ChangeEvent<HTMLInputElement>) {
    inspectFile(e.target.files?.[0]);
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    inspectFile(e.dataTransfer.files?.[0]);
  }

  return (
    <section className="page gen">
      <div className="gen-form">
        <h1>Image size checker</h1>
        <p>Drop an image (stays private in your browser) or type its dimensions to check against LinkedIn specs.</p>
        <div className="stack">
          <div
            className="dropzone"
            onDragOver={(e) => e.preventDefault()}
            onDrop={onDrop}
          >
            <p><b>Drop an image here</b></p>
            <p className="note">PNG, JPG, or WebP — never uploaded anywhere.</p>
            <input type="file" accept="image/*" onChange={onFileChange} aria-label="Choose image to inspect" />
          </div>

          <label>
            Placement / format
            <select value={specId} onChange={(e) => setSpecId(e.target.value)}>
              {SPECS.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label} ({item.width} × {item.height})
                </option>
              ))}
            </select>
          </label>

          <div className="two-col">
            <label>
              Width (px)
              <input type="number" min="0" value={width} onChange={(e) => { setWidth(e.target.value); setFileName(null); }} />
            </label>
            <label>
              Height (px)
              <input type="number" min="0" value={height} onChange={(e) => { setHeight(e.target.value); setFileName(null); }} />
            </label>
          </div>
        </div>
      </div>

      <div>
        <h2>Spec check</h2>
        <div className="stat-grid gap-top">
          <div className="stat-card accent">
            <span>Your image</span>
            <strong>{w} × {h}</strong>
            <small>{fileName ?? "Manual dimensions"}</small>
          </div>
          <div className="stat-card">
            <span>Recommended</span>
            <strong>{spec.width} × {spec.height}</strong>
            <small>Ratio {targetRatio.toFixed(2)}:1</small>
          </div>
          <div className="stat-card">
            <span>Your ratio</span>
            <strong>{actualRatio > 0 ? `${actualRatio.toFixed(2)}:1` : "—"}</strong>
            <small>{ratioOk ? "Matches target" : "Will crop"}</small>
          </div>
        </div>

        <ul className="audit-list gap-top">
          <li className={ratioOk ? "pass" : "miss"}>
            <span className="audit-badge">{ratioOk ? "✓" : "!"}</span>
            <div>
              <b>Aspect ratio</b>
              <p className="note">
                {ratioOk
                  ? "Exact or near-exact match — LinkedIn will display this cleanly without awkward cropping."
                  : `Ratio is off by ${(ratioDiff * 100).toFixed(0)}%. Export closer to ${spec.width} × ${spec.height} to avoid unexpected crops.`}
              </p>
            </div>
          </li>
          <li className={sizeOk ? "pass" : "miss"}>
            <span className="audit-badge">{sizeOk ? "✓" : "!"}</span>
            <div>
              <b>Resolution</b>
              <p className="note">
                {sizeOk
                  ? "Sharp enough for retina screens."
                  : `Smaller than recommended (${spec.width} × ${spec.height}). It may look soft after LinkedIn compression.`}
              </p>
            </div>
          </li>
        </ul>

        <p className="note gap-top">{spec.note}</p>

        {previewUrl && (
          <div className="img-preview gap-top">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={previewUrl} alt={fileName ?? "Uploaded preview"} />
          </div>
        )}
      </div>
    </section>
  );
}
