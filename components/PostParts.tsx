"use client";
import { useState } from "react";

export function PostAuthor({ name, headline }: { name: string; headline: string }) {
  const [followed, setFollowed] = useState(false);

  return (
    <div className="who li-who">
      <i aria-hidden="true" />
      <div className="li-meta">
        <div className="li-name-row">
          <b>{name || "Your name"}</b>
          <span className="li-degree">• 1st</span>
        </div>
        <small>{headline || "Your headline goes here"}</small>
        <small className="li-time">
          <span>2h</span>
          <span aria-hidden="true">•</span>
          <span>Edited</span>
          <span aria-hidden="true">•</span>
          <svg viewBox="0 0 16 16" width="12" height="12" fill="currentColor" aria-label="Visible to anyone">
            <path d="M8 1a7 7 0 1 0 7 7 7 7 0 0 0-7-7zm5.16 6H11a12.5 12.5 0 0 0-.69-3.68A5.52 5.52 0 0 1 13.16 7zM8 2.51c.71.88 1.24 2.55 1.44 4.49H6.56C6.76 5.06 7.29 3.39 8 2.51zM5.69 3.32A12.5 12.5 0 0 0 5 7H2.84a5.52 5.52 0 0 1 2.85-3.68zM2.84 9H5a12.5 12.5 0 0 0 .69 3.68A5.52 5.52 0 0 1 2.84 9zM8 13.49c-.71-.88-1.24-2.55-1.44-4.49h2.88c-.2 1.94-.73 3.61-1.44 4.49zm2.31-.81A12.5 12.5 0 0 0 11 9h2.16a5.52 5.52 0 0 1-2.85 3.68z" />
          </svg>
        </small>
      </div>
      <div className="li-head-actions">
        <button
          type="button"
          className={followed ? "li-follow on" : "li-follow"}
          onClick={() => setFollowed((v) => !v)}
        >
          {followed ? "✓ Following" : "+ Follow"}
        </button>
        <span className="li-dots" aria-hidden="true">•••</span>
      </div>
    </div>
  );
}

export function PostActions({ interactive = false }: { interactive?: boolean }) {
  const [liked, setLiked] = useState(false);
  const [reposted, setReposted] = useState(false);
  const [sent, setSent] = useState(false);

  const likes = liked ? 43 : 42;
  const reposts = reposted ? 4 : 3;

  return (
    <div className="li-footer">
      <div className="li-stats" aria-hidden="true">
        <div className="li-reacts">
          <span className="r-like">
            <svg viewBox="0 0 16 16" width="10" height="10" fill="#fff">
              <path d="M8.864.046C7.908-.193 7.02.53 6.956 1.466c-.072 1.051-.23 2.016-.428 2.59-.125.36-.479 1.013-1.04 1.639-.557.623-1.282 1.178-2.131 1.41C2.685 7.288 2 7.87 2 8.72v4.001c0 .845.682 1.464 1.448 1.545 1.07.114 1.564.415 2.068.723l.048.03c.272.165.578.348.97.484.397.136.861.217 1.466.217h3.5c.937 0 1.599-.477 1.934-1.064a1.86 1.86 0 0 0 .254-.912c0-.152-.023-.312-.077-.464.201-.263.38-.578.488-.901.11-.33.172-.762.004-1.149.069-.13.12-.269.159-.403.077-.27.113-.568.113-.857 0-.288-.036-.585-.113-.856a2.144 2.144 0 0 0-.138-.362 1.9 1.9 0 0 0 .234-1.734c-.206-.592-.682-1.1-1.2-1.272-.847-.282-1.803-.276-2.516-.211a9.84 9.84 0 0 0-.443.05 9.365 9.365 0 0 0-.062-4.509A1.38 1.38 0 0 0 9.125.111z" />
            </svg>
          </span>
          <span className="r-love">
            <svg viewBox="0 0 16 16" width="10" height="10" fill="#fff">
              <path d="M8 14s-6-3.7-6-8a3.4 3.4 0 0 1 6-2.2A3.4 3.4 0 0 1 14 6c0 4.3-6 8-6 8z" />
            </svg>
          </span>
          <span className="r-clap">
            <svg viewBox="0 0 16 16" width="10" height="10" fill="#fff">
              <path d="M8 1.5l1.8 3.9 4.2.5-3.1 2.9.8 4.2L8 10.9 4.3 13l.8-4.2L2 5.9l4.2-.5z" />
            </svg>
          </span>
          <span className="li-stat-num">{likes}</span>
        </div>
        <span className="li-stat-right">8 comments · {reposts} reposts</span>
      </div>

      <div className="acts li-acts" aria-hidden={!interactive}>
        <button
          type="button"
          className={liked ? "on" : ""}
          onClick={() => interactive && setLiked((v) => !v)}
          tabIndex={interactive ? 0 : -1}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill={liked ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z" />
          </svg>
          <span>Like</span>
        </button>

        <button type="button" tabIndex={interactive ? 0 : -1}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5Z" />
          </svg>
          <span>Comment</span>
        </button>

        <button
          type="button"
          className={reposted ? "on" : ""}
          onClick={() => interactive && setReposted((v) => !v)}
          tabIndex={interactive ? 0 : -1}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="m17 2 4 4-4 4" />
            <path d="M3 11v-1a4 4 0 0 1 4-4h14" />
            <path d="m7 22-4-4 4-4" />
            <path d="M21 13v1a4 4 0 0 1-4 4H3" />
          </svg>
          <span>{reposted ? "Reposted" : "Repost"}</span>
        </button>

        <button
          type="button"
          className={sent ? "on" : ""}
          onClick={() => {
            if (!interactive) return;
            setSent(true);
            setTimeout(() => setSent(false), 1600);
          }}
          tabIndex={interactive ? 0 : -1}
        >
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <path d="m22 2-7 20-4-9-9-4Z" />
            <path d="M22 2 11 13" />
          </svg>
          <span>{sent ? "Sent" : "Send"}</span>
        </button>
      </div>
    </div>
  );
}
