import { useEffect, useRef, useState } from "react";
import { useDemo } from "../store/demo";
import type { Lang } from "../types";

const locales = { en: "en-IN", hi: "hi-IN", te: "te-IN" };
type Recognition = {
  lang: string;
  start(): void;
  abort(): void;
  onresult: (event: { results: { transcript: string }[][] }) => void;
  onerror: () => void;
  onend: () => void;
};
type Browser = Window & {
  SpeechRecognition?: new () => Recognition;
  webkitSpeechRecognition?: new () => Recognition;
};
export function useSpeech() {
  const lang = useDemo((s) => s.lang);
  const [error, fail] = useState("");
  const [listening, set] = useState(false);
  const [volume, level] = useState(0);
  const timeout = useRef(0);
  const current = useRef<Recognition | null>(null);
  const stopMeter = useRef(() => {});
  function stop() {
    clearTimeout(timeout.current);
    const rec = current.current;
    current.current = null;
    rec?.abort();
    stopMeter.current();
    stopMeter.current = () => {};
    window.speechSynthesis?.cancel();
    set(false);
  }
  useEffect(() => () => stop(), [lang]);
  function say(text: string, language: Lang = lang) {
    stop();
    fail("");
    if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
      fail("noAudio");
      return;
    }
    try {
      const speech = new SpeechSynthesisUtterance(text);
      speech.lang = locales[language];
      speech.onerror = (e) => {
        if (e.error !== "canceled" && e.error !== "interrupted") fail("noAudio");
      };
      window.speechSynthesis.speak(speech);
    } catch {
      fail("noAudio");
    }
  }
  async function meter(rec: Recognition) {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const release = () => stream.getTracks().forEach((track) => track.stop());
      if (current.current !== rec) {
        release();
        return;
      }
      stopMeter.current = release;
      const ctx = new AudioContext();
      const analyser = ctx.createAnalyser();
      ctx.createMediaStreamSource(stream).connect(analyser);
      const buffer = new Uint8Array(analyser.frequencyBinCount);
      const id = setInterval(() => {
        analyser.getByteFrequencyData(buffer);
        level(buffer.reduce((a, b) => a + b, 0) / buffer.length);
      }, 90);
      stopMeter.current = () => {
        clearInterval(id);
        release();
        void ctx.close();
        level(0);
      };
    } catch (error) {
      if (current.current !== rec) return;
      stopMeter.current();
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        stop();
        fail("micError");
      }
    }
  }
  function listen(done: (text: string) => void) {
    stop();
    fail("");
    if (listening) return;
    const api = window as Browser;
    const Constructor = api.SpeechRecognition || api.webkitSpeechRecognition;
    if (!Constructor) {
      fail("micError");
      return;
    }
    try {
      const rec = new Constructor();
      rec.lang = locales[lang];
      current.current = rec;
      rec.onresult = (e) => {
        if (current.current !== rec) return;
        const text = e.results[0]?.[0]?.transcript.trim();
        stop();
        if (text) done(text);
        else fail("micError");
      };
      rec.onend = rec.onerror = () => {
        if (current.current === rec) {
          stop();
          fail("micError");
        }
      };
      set(true);
      rec.start();
      timeout.current = window.setTimeout(() => {
        stop();
        fail("micError");
      }, 15000);
      void meter(rec);
    } catch {
      stop();
      fail("micError");
    }
  }
  return { say, listen, error, listening, volume, stop, fail };
}
