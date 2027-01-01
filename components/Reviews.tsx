"use client";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useStored } from "@/lib/useStored";

interface Review {
  id: string;
  name: string;
  role: string;
  rating: number;
  comment: string;
  date: string;
  sample?: boolean;
}

const MAX_STARS = 5;

function isSampleReview(review: Review): boolean {
  return Boolean(review.sample) || review.id.startsWith("sample-");
}

function Stars({ value }: { value: number }) {
  return (
    <span className="stars" aria-label={`${value} out of ${MAX_STARS} stars`}>
      {Array.from({ length: MAX_STARS }, (_, i) => (
        <span key={i} className={i < value ? "on" : ""}>★</span>
      ))}
    </span>
  );
}

export function Reviews() {
  const [localReviews, setLocalReviews, ready] = useStored<Review[]>("wld-reviews-v2", []);
  const [remoteReviews, setRemoteReviews] = useState<Review[] | null>(null);
  const [sharedMode, setSharedMode] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [website, setWebsite] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // Remove any legacy sample placeholder entries saved in older visits.
  useEffect(() => {
    if (!ready) return;
    if (localReviews.some(isSampleReview)) {
      setLocalReviews((cur) => cur.filter((r) => !isSampleReview(r)));
    }
  }, [ready, localReviews, setLocalReviews]);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const res = await fetch("/api/reviews", { cache: "no-store" });
        if (!res.ok) throw new Error("Failed");
        const data = (await res.json()) as { configured?: boolean; reviews?: Review[] };
        if (!active) return;
        if (data.configured && Array.isArray(data.reviews)) {
          setSharedMode(true);
          setRemoteReviews(data.reviews);
        } else {
          setSharedMode(false);
        }
      } catch {
        if (active) setSharedMode(false);
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const visibleReviews =
    sharedMode && remoteReviews
      ? remoteReviews
      : localReviews.filter((r) => !isSampleReview(r));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setNotice("");
    setError("");
    const cleanName = name.trim();
    const cleanComment = comment.trim();
    if (!cleanName || cleanComment.length < 3) {
      setError("Please add your name and a short review.");
      return;
    }

    if (sharedMode) {
      setSubmitting(true);
      try {
        const res = await fetch("/api/reviews", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            name: cleanName,
            role: role.trim(),
            rating,
            comment: cleanComment,
            website,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as { review?: Review; error?: string };
        if (!res.ok || !data.review) {
          setError(data.error || "Could not post your review right now.");
          return;
        }
        setRemoteReviews((cur) => [data.review!, ...(cur ?? [])]);
        setName("");
        setRole("");
        setRating(5);
        setComment("");
        setWebsite("");
        setNotice("Thanks. Your review is now live for everyone.");
      } catch {
        setError("Network error while saving your review. Please try again.");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    const entry: Review = {
      id: `${Date.now()}`,
      name: cleanName,
      role: role.trim() || "LinkedIn writer",
      rating,
      comment: cleanComment,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    };

    setLocalReviews((cur) => [entry, ...cur.filter((r) => !isSampleReview(r))]);
    setName("");
    setRole("");
    setRating(5);
    setComment("");
    setNotice("Saved locally in this browser. Shared database connection is pending setup.");
  }

  function removeLocal(id: string) {
    setLocalReviews((cur) => cur.filter((r) => r.id !== id && !isSampleReview(r)));
  }

  const avg = visibleReviews.length
    ? (visibleReviews.reduce((sum, r) => sum + r.rating, 0) / visibleReviews.length).toFixed(1)
    : null;

  return (
    <section className="band soft" id="reviews">
      <div className="row spread">
        <div>
          <h2>Reader reviews & feedback</h2>
          <p className="note gap-top">
            {sharedMode
              ? "Public reviews submitted by real WriteLikeDasari users."
              : "No login needed. Reviews are currently saved per browser until the shared database finishes connecting."}
          </p>
        </div>
        {avg && (
          <div className="score-pill">
            <strong>{avg}</strong>
            <span>/ 5 ({visibleReviews.length})</span>
          </div>
        )}
      </div>

      <div className="reviews-grid gap-top-lg">
        <form className="review-form" onSubmit={submit}>
          <h3>Leave a review</h3>
          <div className="two-col">
            <label>
              Your name
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={60}
                placeholder="e.g. Alex Rivera"
              />
            </label>
            <label>
              Role (optional)
              <input
                value={role}
                onChange={(e) => setRole(e.target.value)}
                maxLength={60}
                placeholder="e.g. Product Designer"
              />
            </label>
          </div>
          <div style={{ position: "absolute", left: "-9999px", width: 1, height: 1, overflow: "hidden" }} aria-hidden="true">
            <label>
              Website
              <input tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </label>
          </div>
          <div>
            <span className="field-label">Rating</span>
            <div className="star-picker" role="group" aria-label="Select rating">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  aria-label={`${value} star${value === 1 ? "" : "s"}`}
                  aria-pressed={rating === value}
                  className={value <= rating ? "on" : ""}
                  onClick={() => setRating(value)}
                >
                  ★
                </button>
              ))}
            </div>
          </div>
          <label>
            What did you use, and how did it help?
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              required
              minLength={3}
              maxLength={500}
              placeholder="Share honest feedback on the tools you tried…"
            />
          </label>
          <div className="row">
            <button type="submit" className="btn" disabled={submitting}>
              {submitting ? "Posting…" : "Post review"}
            </button>
            {notice && <span className="note" role="status">{notice}</span>}
            {error && <span className="note" role="alert" style={{ color: "var(--blue)" }}>{error}</span>}
          </div>
        </form>

        <div className="review-list">
          {loading ? (
            <div className="review-empty">
              <p className="note">Loading reviews…</p>
            </div>
          ) : visibleReviews.length === 0 ? (
            <div className="review-empty">
              <h3>No reviews yet</h3>
              <p className="note">Be the first to share feedback using the form.</p>
            </div>
          ) : (
            visibleReviews.map((review) => (
              <article key={review.id} className="review-card">
                <div className="row spread">
                  <Stars value={review.rating} />
                  <span className="note">{review.date}</span>
                </div>
                <p>{review.comment}</p>
                <div className="row spread">
                  <div>
                    <b>{review.name}</b>
                    <span className="note"> · {review.role}</span>
                  </div>
                  {!sharedMode && (
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => removeLocal(review.id)}
                    >
                      Remove
                    </button>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
