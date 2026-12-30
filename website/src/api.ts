// Talks to the Python API. The types match app/screen.py and app/api.py.

export type Language = "en" | "te" | "hi";

export type Sump = {
  full_feet: number;
  feet: number | null;
  litres: string | null;
  level_known: boolean;
  runs_out_feet: number;
  book_by_feet: number | null;
  description: string;
};

export type Screen = { code: string; text: string; details: string[]; sump: Sump };

// The visitor's own copy of the demo building. Only the server looks inside it.
export type Demo = { started: string | null; added: object[]; waiting: object | null };

export type Shown = { demo: Demo; screen: Screen };
export type Reply = Shown & { lines: string[]; choices: string[]; understood: boolean };

export const newDemo: Demo = { started: null, added: [], waiting: null };

// An error that carries a sentence for the visitor
export class SpokenError extends Error {}

async function call<T>(path: string, body?: object): Promise<T> {
  const response = await fetch(path, {
    method: body ? "POST" : "GET",
    headers: body ? { "Content-Type": "application/json" } : {},
    body: body && JSON.stringify(body),
  });
  if (response.status === 429) throw new SpokenError((await response.json()).detail);
  if (!response.ok) throw new Error(`The server answered ${response.status}`);
  return response.json();
}

export const showDemo = (demo: Demo, language: Language) => call<Shown>("/api/try/screen", { demo, language });

export const sendMessage = (demo: Demo, language: Language, text: string) =>
  call<Reply>("/api/try/message", { demo, language, text });

export const showBuilding = (code: string, language: Language) =>
  call<{ screen: Screen }>(`/api/buildings/${encodeURIComponent(code)}?language=${language}`);
