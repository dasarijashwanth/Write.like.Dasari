"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";

interface ProModalProps {
  open: boolean;
  feature?: string;
  onClose: () => void;
  /** Lets the owner/tester proceed to call /api/ai when ANTHROPIC_API_KEY is configured locally. */
  onTryLocal?: () => void;
}

export function ProModal({ open, feature = "AI tools", onClose, onTryLocal }: ProModalProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="pro-modal"
      data-lenis-prevent
      aria-labelledby="pro-modal-title"
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="pro-inner">
        <div className="row spread">
          <span className="tag">Pro feature · AI API</span>
          <button type="button" className="pro-close" aria-label="Close upgrade modal" onClick={onClose}>
            ✕
          </button>
        </div>

        <h2 id="pro-modal-title">Unlock {feature} with Pro</h2>
        <p className="note">
          All 14 browser tools stay free forever. AI generation and rewriting use our API credits and require a Pro or Team plan.
        </p>

        <div className="pro-plans">
          <div className="pro-plan featured">
            <div className="row spread">
              <b>Pro</b>
              <span className="tag">Popular</span>
            </div>
            <div className="price-line">
              <strong>$9.99</strong>
              <span>/ month</span>
            </div>
            <ul>
              <li>Post, Hook, Headline, About & Hashtag AI</li>
              <li>Studio AI edits & Carousel AI slide builder</li>
              <li>My style voice rules applied automatically</li>
            </ul>
            <Link className="btn hi" href="/pricing" onClick={onClose}>
              Upgrade to Pro ($9.99/mo)
            </Link>
          </div>

          <div className="pro-plan">
            <b>Team</b>
            <div className="price-line">
              <strong>$19.99</strong>
              <span>/ month</span>
            </div>
            <ul>
              <li>Everything in Pro for up to 5 seats</li>
              <li>Shared brand themes & banners</li>
              <li>Team content mix & hiring audits</li>
            </ul>
            <Link className="btn line" href="/pricing" onClick={onClose}>
              Choose Team ($19.99/mo)
            </Link>
          </div>
        </div>

        <div className="pro-foot">
          <button type="button" className="link-btn" onClick={onClose}>
            Keep using free tools
          </button>
          {onTryLocal && (
            <button
              type="button"
              className="link-btn"
              onClick={() => {
                onClose();
                onTryLocal();
              }}
            >
              Use local API key instead
            </button>
          )}
        </div>
        <p className="note pro-disclaimer">
          Payments aren’t connected yet. Connect Stripe or another billing provider before charging users.
        </p>
      </div>
    </dialog>
  );
}
