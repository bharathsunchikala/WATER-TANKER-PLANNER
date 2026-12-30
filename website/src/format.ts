// How numbers and dates look on the pages (SPEC.md, D5). The digits are 0 to 9 in every language.

import type { Language } from "./api";

const locale = { en: "en-IN", te: "te-IN", hi: "hi-IN" };

// Indian style: 3,39,508
export const number = (value: number) => Math.round(value).toLocaleString("en-IN");

export const rupees = (value: number) => `₹${number(value)}`;

// "2026-12" becomes December 2026
export function monthName(month: string, language: Language) {
  const [year, index] = month.split("-").map(Number);
  return new Intl.DateTimeFormat(`${locale[language]}-u-nu-latn`, { month: "long", year: "numeric" }).format(new Date(year, index - 1, 1));
}

// Always in India time, on a 12-hour clock
export function dayAndTime(time: string, language: Language) {
  const date = new Date(time);
  const day = new Intl.DateTimeFormat(`${locale[language]}-u-nu-latn`, { day: "numeric", month: "short", timeZone: "Asia/Kolkata" }).format(date);
  const clock = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" }).format(date);
  return `${day}, ${clock}`;
}
