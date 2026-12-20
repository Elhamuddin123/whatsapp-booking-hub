import { z } from "zod";
export async function calendlyGet(path: string, query: Record<string, string> = {}) {
  const key = process.env["CALENDLY_API_KEY"];
  const lovableKey = process.env["LOVABLE_API_KEY"];
  if (!key || !lovableKey) throw new Error("Calendly is not connected to this app.");
  const url = new URL(`https://connector-gateway.lovable.dev/calendly${path}`);
  for (const [name, value] of Object.entries(query)) url.searchParams.set(name, value);
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${lovableKey}`, "X-Connection-Api-Key": key },
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) {
    const body = await response.text();
    console.error(`Calendly request failed [${response.status}]: ${body}`);
    throw new Error(`Calendly request failed [${response.status}]: ${body}`);
  }
  return response.json() as Promise<unknown>;
}
export const calendlyAccountSchema = z.object({
  resource: z.object({ email: z.string(), uri: z.string(), scheduling_url: z.string().url() }),
});
