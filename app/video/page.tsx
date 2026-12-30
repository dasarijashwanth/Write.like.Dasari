import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Video downloader" };

/** Placeholder: this needs a server and a review of LinkedIn's terms before it is built. */
export default function VideoPage() {
  return (
    <section className="page band video">
      <h1>Save a LinkedIn video</h1>
      <p className="lead">This tool is coming later. It will only work with videos you own or have permission to reuse.</p>
      <div><Link className="btn hi" href="/tools">See the other tools</Link></div>
    </section>
  );
}
