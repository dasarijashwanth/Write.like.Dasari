"use client";
import { useState } from "react";
import type { FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CopyButton } from "@/components/CopyButton";
import { askAI, messageOf } from "@/lib/ai";
import type { Generator } from "@/lib/generators";
import { sendToStudio, useStored } from "@/lib/useStored";

export function GeneratorForm({ generator }: { generator: Generator }) {
  const router = useRouter();
  const defaults = Object.fromEntries(generator.fields.map((field) => [field.id, field.value]));
  const [values, setValues] = useStored<Record<string, string>>(`wld-form-${generator.id}`, defaults);
  const [results, setResults] = useState(generator.examples);
  const [status, setStatus] = useState("Example output. Generate to replace it.");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setStatus("Usually takes a few seconds.");
    try {
      setResults((await askAI(generator.id, values)) as string[]);
      setStatus("Check every claim before you post.");
    } catch (error) {
      setStatus(messageOf(error));
    } finally {
      setBusy(false);
    }
  }

  function open(text: string) {
    sendToStudio(text, generator.id === "hashtags");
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
          <button className="btn" disabled={busy}>{busy ? "Writing…" : "Generate"}</button>
        </form>
      </div>
      <div>
        <h2>{generator.resultTitle}</h2>
        <p className="note gap-top" role="status">{status}</p>
        <div className="out">
          {results.map((text, i) => (
            <article key={`${i}-${text}`} style={{ animationDelay: `${i * 60}ms` }}>
              {text}
              <div className="row">
                <CopyButton text={text} />
                <button type="button" className="btn line" onClick={() => open(text)}>Open in studio</button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
