"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { ProModal } from "@/components/ProModal";
import { askAI, messageOf } from "@/lib/ai";
import { applyMyStyle, DEFAULT_MY_STYLE, MY_STYLE_KEY } from "@/lib/myStyle";
import type { MyStyle } from "@/lib/myStyle";
import type { Generator } from "@/lib/generators";
import { sendToStudio, useStored } from "@/lib/useStored";

export function GeneratorForm({ generator }: { generator: Generator }) {
  const router = useRouter();
  const defaults = Object.fromEntries(generator.fields.map((field) => [field.id, field.value]));
  const [values, setValues] = useStored<Record<string, string>>(`wld-form-${generator.id}`, defaults);
  const [myStyle, setMyStyle] = useStored<MyStyle>(MY_STYLE_KEY, DEFAULT_MY_STYLE);
  const [results, setResults] = useState(generator.examples);
  const [status, setStatus] = useState("Example output. AI generation requires Pro ($9.99/mo).");
  const [busy, setBusy] = useState(false);
  const [showPro, setShowPro] = useState(false);

  async function runGenerate() {
    setBusy(true);
    setStatus("Usually takes a few seconds.");
    try {
      const payload = myStyle.enabled ? { ...values, styleNote: myStyle.voiceNote } : values;
      setResults((await askAI(generator.id, payload)) as string[]);
      setStatus("Check every claim before you post.");
    } catch (error) {
      setStatus(messageOf(error));
    } finally {
      setBusy(false);
    }
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowPro(true);
  }

  const formatResult = (text: string) =>
    generator.id === "post" || generator.id === "about"
      ? applyMyStyle(text, myStyle, generator.id === "post")
      : text;

  function open(text: string) {
    sendToStudio(formatResult(text), generator.id === "hashtags");
    router.push("/studio");
  }

  return (
    <section className="page gen">
      <div className="gen-form">
        <h1>{generator.title}</h1>
        <p>{generator.intro}</p>
        <form onSubmit={submit}>
          {generator.fields.map((field) => {
            const shared = {
              value: values[field.id] ?? "",
              required: field.required,
              onChange: (event: { target: { value: string } }) => {
                const { value } = event.target;
                setValues((current) => ({ ...current, [field.id]: value }));
              },
            };
            return (
              <label key={field.id}>
                {field.label}
                {field.kind === "area" ? <textarea rows={4} {...shared} />
                  : field.kind === "select" ? <select {...shared}>{field.options?.map((option) => <option key={option}>{option}</option>)}</select>
                  : <input {...shared} />}
              </label>
            );
          })}
          <div className="style-inline">
            <label className="check-row">
              <input
                type="checkbox"
                checked={myStyle.enabled}
                onChange={(event) => setMyStyle((cur) => ({ ...cur, enabled: event.target.checked }))}
              />
              <span>Use My style</span>
            </label>
            <Link className="link-btn" href="/studio">Edit style</Link>
          </div>
          <button className="btn" disabled={busy}>
            {busy ? "Writing…" : "Generate with Pro AI"}
          </button>
        </form>
      </div>
      <ProModal
        open={showPro}
        feature={generator.title}
        onClose={() => setShowPro(false)}
        onTryLocal={runGenerate}
      />
      <div>
        <h2>{generator.resultTitle}</h2>
        <p className="note gap-top" role="status">{status}</p>
        <div className="out">
          {results.map((text, i) => {
            const shown = formatResult(text);
            return (
              <article key={`${i}-${text}`} style={{ animationDelay: `${i * 60}ms` }}>
                {shown}
                <div className="row">
                  <CopyButton text={shown} linkedInSpacing={generator.id === "post" || generator.id === "about"} />
                  <button type="button" className="btn line" onClick={() => open(text)}>Open in studio</button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
