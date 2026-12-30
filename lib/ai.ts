/** Calls our own API route. The API key never reaches the browser. */
export async function askAI(task: string, fields: Record<string, string>): Promise<unknown> {
  let response: Response;
  try {
    response = await fetch("/api/ai", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ task, fields }),
    });
  } catch {
    throw new Error("Couldn’t reach the server. Check your connection and try again.");
  }
  const data = (await response.json().catch(() => null)) as { result?: unknown; error?: string } | null;
  if (!response.ok || !data) throw new Error(data?.error ?? "That didn’t go through. Try again.");
  return data.result;
}

export function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : "Something went wrong. Try again.";
}
