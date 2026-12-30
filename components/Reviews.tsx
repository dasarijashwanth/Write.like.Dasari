"use client";
import { useState } from "react";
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

const SAMPLE_REVIEWS: Review[] = [
  {
    id: "sample-1",
    name: "Priya N.",
    role: "Product Manager",
    rating: 5,
    comment: "The mobile fold preview saved me from burying my hook under the 'see more' cut. Everything feels fast and uncluttered.",
    date: "Sample preview",
    sample: true,
  },
  {
    id: "sample-2",
    name: "Marcus T.",
    role: "Software Engineer",
    rating: 5,
    comment: "Love having the banner maker, image size checker, and carousel export in one place without signing up for another account.",
    date: "Sample preview",
    sample: true,
  },
  {
    id: "sample-3",
    name: "Hannah K.",
    role: "Design Lead",
    rating: 4,
    comment: "The personal brand assessment and 7-day starter kit made it easy to finally tighten my headline and About section.",
    date: "Sample preview",
    sample: true,
  },
  {
    id: "sample-4",
    name: "Devon R.",
    role: "Recruiter",
    rating: 5,
    comment: "The hiring post audit caught two things we kept leaving out — salary range and a cleaner call to action.",
    date: "Sample preview",
    sample: true,
  },
];

const MAX_STARS = 5;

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
  const [reviews, setReviews] = useStored<Review[]>("wld-reviews-v2", SAMPLE_REVIEWS);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [notice, setNotice] = useState("");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanComment = comment.trim();
    if (!cleanName || !cleanComment) return;

    const entry: Review = {
      id: `${Date.now()}`,
      name: cleanName,
      role: role.trim() || "LinkedIn writer",
      rating,
      comment: cleanComment,
      date: new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }),
    };

    setReviews((cur) => [entry, ...cur]);
    setName("");
    setRole("");
    setRating(5);
    setComment("");
    setNotice("Thanks — your review was added below (saved locally in this browser).");
  }

  function remove(id: string) {
    setReviews((cur) => cur.filter((r) => r.id !== id));
  }

  const avg = reviews.length
    ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1)
    : null;

  return (
    <section className="band soft" id="reviews">
      <div className="row spread">
        <div>
          <h2>Reader reviews & feedback</h2>
          <p className="note gap-top">
            Includes sample placeholder reviews for preview — replace them with real user feedback once launched. New submissions save locally in this browser.
          </p>
        </div>
        {avg && (
          <div className="score-pill">
            <strong>{avg}</strong>
            <span>/ 5 ({reviews.length})</span>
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
              maxLength={500}
              placeholder="Share honest feedback on the tools you tried…"
            />
          </label>
          <div className="row">
            <button type="submit" className="btn">Post review</button>
            {notice && <span className="note" role="status">{notice}</span>}
          </div>
        </form>

        <div className="review-list">
          {reviews.length === 0 ? (
            <div className="review-empty">
              <h3>No reviews yet</h3>
              <p className="note">Share feedback using the form to add one here.</p>
            </div>
          ) : (
            reviews.map((review) => (
              <article key={review.id} className="review-card">
                <div className="row spread">
                  <Stars value={review.rating} />
                  <div className="row">
                    {review.sample && <span className="tag">Sample</span>}
                    <span className="note">{review.date}</span>
                  </div>
                </div>
                <p>{review.comment}</p>
                <div className="row spread">
                  <div>
                    <b>{review.name}</b>
                    <span className="note"> · {review.role}</span>
                  </div>
                  <button
                    type="button"
                    className="link-btn"
                    onClick={() => remove(review.id)}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
