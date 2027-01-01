import { api } from "./services/client";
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

export type Scenario = {
  use_percent: number;
  extra_hours: number;
  daily_litres: number;
  hours_left: number;
  delivery: number;
  buffer: number;
  deadline: string;
  range: string;
  urgent: boolean;
};

export type Screen = { code: string; text: string; details: string[]; sump: Sump; scenarios?: Scenario[] };

// The visitor's own copy of the demo building. Only the server looks inside it.
export type Demo = { started: string | null; added: object[]; waiting: object | null };

export type Shown = { demo: Demo; screen: Screen };
export type Reply = Shown & { lines: string[]; choices: string[]; understood: boolean };

export const newDemo: Demo = { started: null, added: [], waiting: null };

export class SpokenError extends Error {} // carries a sentence for the visitor
export class RefusedError extends Error {} // the server can't use what we sent
export class MissingError extends Error {} // there is nothing at this address
export class LoginError extends Error {} // the committee must log in first

export async function call<T>(path: string, body?: object, method = body ? "POST" : "GET"): Promise<T> {
  const response = await api.request<T>({ url: path, method, data: body });
  if (response.status === 429) throw new SpokenError((response.data as { detail: string }).detail);
  if (response.status === 422) throw new RefusedError();
  if (response.status === 404) throw new MissingError();
  if (response.status === 401) throw new LoginError();
  if (response.status >= 400) throw new Error(`The server answered ${response.status}`);
  return response.data;
}

export const showDemo = (demo: Demo, language: Language) =>
  call<Shown>("/api/try/screen", { demo, language });

export const sendMessage = (demo: Demo, language: Language, text: string) =>
  call<Reply>("/api/try/message", { demo, language, text });

export const showBuilding = (code: string, language: Language) =>
  call<{ screen: Screen }>(`/api/buildings/${encodeURIComponent(code)}?language=${language}`);
