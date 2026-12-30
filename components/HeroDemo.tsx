"use client";
import { useEffect, useRef, useState } from "react";
import type { PointerEvent } from "react";
import { PostActions, PostAuthor } from "@/components/PostParts";
import { toggleStyle } from "@/lib/unicode";

const RAW = ["I rewrote one line 12 times.", "The first line, naturally.", "Short beats clever", "draft → cut → post"];
const DONE = [toggleStyle(RAW[0], "bold"), toggleStyle(RAW[1], "italic"), `• ${RAW[2]}`, toggleStyle(RAW[3], "mono")];
const BUTTONS = ["𝗕", "𝘐", "•", "𝚖"];
const LOOP = 8;

function Mug() {
  return (
    <svg className="mug" viewBox="0 0 150 170" aria-hidden="true">
      <g className="steam" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round">
        <path d="M46 62q-12-14 0-27t0-26" /><path d="M70 58q-12-14 0-27t0-26" /><path d="M94 62q-12-14 0-27t0-26" />
      </g>
      <ellipse cx="72" cy="160" rx="66" ry="8" fill="#d98a6a" />
      <path d="M108 92h12a20 20 0 0 1 0 42h-14" fill="none" stroke="#8c3047" strokeWidth="11" />
      <path d="M22 76h96v52a30 30 0 0 1-30 30H52a30 30 0 0 1-30-30z" fill="#a83e55" />
      <path d="M94 76h24v52a30 30 0 0 1-30 30h-8q14-10 14-34z" fill="#8c3047" />
      <ellipse cx="70" cy="76" rx="48" ry="9" fill="#c25a70" />
      <ellipse cx="70" cy="77" rx="40" ry="6" fill="#4d2a20" />
      <path d="M44 104l8 24 9-18 9 18 8-24" fill="none" stroke="#ffd866" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function HeroDemo() {
  const stage = useRef<HTMLDivElement>(null);
  // Steps 1 to 4 highlight a line, which turns styled one step later. It starts finished.
  const [step, setStep] = useState(LOOP - 1);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = setInterval(() => {
      if (!document.hidden) setStep((current) => (current + 1) % LOOP);
    }, 1150);
    return () => clearInterval(timer);
  }, []);

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--ry", `${((event.clientX - box.left) / box.width - 0.5) * 12}deg`);
    event.currentTarget.style.setProperty("--rx", `${(0.5 - (event.clientY - box.top) / box.height) * 9}deg`);
  }

  function settle() {
    stage.current?.style.removeProperty("--rx");
    stage.current?.style.removeProperty("--ry");
  }

  return (
    <div className="stage" ref={stage} onPointerMove={tilt} onPointerLeave={settle}>
      <b className="chip c1" aria-hidden="true">𝗕</b>
      <b className="chip c2" aria-hidden="true">#</b>
      <b className="chip c3" aria-hidden="true">𝘐</b>
      <Mug />
      <div className="bar" aria-hidden="true">
        {BUTTONS.map((label, i) => <b key={label} className={step === i + 1 ? "on" : ""}>{label}</b>)}
      </div>
      <div className="post li-post">
        <PostAuthor name="Your name" headline="Your headline, live in the preview" />
        <div className="demo">
          {RAW.map((line, i) => (
            <p key={line} className={step === i + 1 ? "on" : ""}>{step > i + 1 ? DONE[i] : line}</p>
          ))}
        </div>
        <PostActions />
      </div>
    </div>
  );
}
