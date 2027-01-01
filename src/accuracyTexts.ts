// The texts of the accuracy page. Telugu and Hindi still need a native speaker's check (SPEC.md, D4).

import type { Language } from "./api";

const en = {
  title: "How good are the forecasts?",
  intro: "Each real reading is compared with what the app said 24 and 48 hours before. The demo building is never counted here.",
  noTanks: "No real tank is connected yet, so there is nothing to compare.",
  loading: "Loading the comparisons…",
  notLoaded: "The comparisons could not be loaded.",
  labels: { "real building": "Real building", "real home tank": "Real home tank" } as Record<string, string>,
  ahead: (hours: number) => `${hours} hours ahead`,
  comparisons: "Comparisons",
  plannerError: "Average error of this app",
  baselineError: "Average error of a simple guess",
  closer: "This app was closer",
  leftOut: "Left out",
  error: (litres: string, share: string) => `${litres} litres (${share}% of the sump)`,
  outOf: (part: number, whole: number) => `${part} of ${whole}`,
  verdicts: {
    too_early: "too early to judge. At least 10 comparisons are needed.",
    planner_better: "this app does better than the simple guess.",
    baseline_better: "the simple guess does better than this app.",
    draw: "no difference between this app and the simple guess.",
  },
  replayedTitle: "Replayed",
  replayed: "These readings were first noted on paper. The app went through them in order, and each forecast knew only the readings before it.",
  howTitle: "How it is measured",
  how: "The simple guess says that people will use the same as on the last full day. A forecast that can't beat it is not worth much. Saved forecasts are never changed.",
  leftOutWhy: "A comparison is left out when water came in between and nobody measured it, because then nobody knows the right answer.",
};

type AccuracyTexts = typeof en;

const te: AccuracyTexts = {
  title: "అంచనాలు ఎంత సరిగ్గా ఉన్నాయి?",
  intro: "ప్రతి నిజమైన రీడింగ్‌ను, 24 మరియు 48 గంటల ముందు యాప్ చెప్పిన దానితో పోలుస్తాము. డెమో భవనాన్ని ఇక్కడ ఎప్పుడూ లెక్కించము.",
  noTanks: "ఇంకా నిజమైన ట్యాంక్ ఏదీ లేదు, కాబట్టి పోల్చడానికి ఏమీ లేదు.",
  loading: "పోలికలు వస్తున్నాయి…",
  notLoaded: "పోలికలు చూపించలేకపోయాము.",
  labels: { "real building": "నిజమైన భవనం", "real home tank": "నిజమైన ఇంటి ట్యాంక్" },
  ahead: (hours) => `${hours} గంటల ముందు`,
  comparisons: "పోలికలు",
  plannerError: "ఈ యాప్ సగటు తేడా",
  baselineError: "సాధారణ అంచనా సగటు తేడా",
  closer: "ఈ యాప్ దగ్గరగా ఉన్నవి",
  leftOut: "వదిలేసినవి",
  error: (litres, share) => `${litres} లీటర్లు (సంపులో ${share}%)`,
  outOf: (part, whole) => `${whole}లో ${part}`,
  verdicts: {
    too_early: "ఇప్పుడే చెప్పలేము. కనీసం 10 పోలికలు కావాలి.",
    planner_better: "సాధారణ అంచనా కంటే ఈ యాప్ మెరుగ్గా ఉంది.",
    baseline_better: "ఈ యాప్ కంటే సాధారణ అంచనా మెరుగ్గా ఉంది.",
    draw: "ఈ యాప్‌కు, సాధారణ అంచనాకు తేడా లేదు.",
  },
  replayedTitle: "మళ్లీ లెక్కించినవి",
  replayed: "ఈ రీడింగులను మొదట కాగితంపై రాశారు. యాప్ వాటిని వరుసగా చూసింది, ప్రతి అంచనాకు దాని ముందు రీడింగులు మాత్రమే తెలుసు.",
  howTitle: "ఎలా కొలుస్తాము",
  how: "సాధారణ అంచనా అంటే, గత పూర్తి రోజున వాడినంతే మళ్లీ వాడతారని అనుకోవడం. దాన్ని మించలేని అంచనాకు పెద్ద విలువ లేదు. సేవ్ చేసిన అంచనాలను ఎప్పుడూ మార్చము.",
  leftOutWhy: "మధ్యలో నీళ్లు వచ్చి, ఎవరూ కొలవకపోతే ఆ పోలికను వదిలేస్తాము, ఎందుకంటే సరైన సమాధానం ఎవరికీ తెలియదు.",
};

const hi: AccuracyTexts = {
  title: "अनुमान कितने सही हैं?",
  intro: "हर असली रीडिंग की तुलना उससे होती है जो ऐप ने 24 और 48 घंटे पहले कहा था। डेमो इमारत यहाँ कभी नहीं गिनी जाती।",
  noTanks: "अभी कोई असली टंकी नहीं जुड़ी है, इसलिए तुलना के लिए कुछ नहीं है।",
  loading: "तुलनाएँ आ रही हैं…",
  notLoaded: "तुलनाएँ नहीं दिखा सके।",
  labels: { "real building": "असली इमारत", "real home tank": "असली घर की टंकी" },
  ahead: (hours) => `${hours} घंटे पहले`,
  comparisons: "तुलनाएँ",
  plannerError: "इस ऐप की औसत गलती",
  baselineError: "साधारण अंदाज़े की औसत गलती",
  closer: "यह ऐप ज़्यादा करीब रहा",
  leftOut: "छोड़ी गईं",
  error: (litres, share) => `${litres} लीटर (टंकी का ${share}%)`,
  outOf: (part, whole) => `${whole} में से ${part}`,
  verdicts: {
    too_early: "अभी कहना जल्दी है। कम से कम 10 तुलनाएँ चाहिए।",
    planner_better: "यह ऐप साधारण अंदाज़े से बेहतर है।",
    baseline_better: "साधारण अंदाज़ा इस ऐप से बेहतर है।",
    draw: "इस ऐप और साधारण अंदाज़े में कोई फर्क नहीं है।",
  },
  replayedTitle: "दोबारा चलाई गई",
  replayed: "ये रीडिंग पहले कागज़ पर लिखी गई थीं। ऐप ने इन्हें क्रम से देखा, और हर अनुमान को सिर्फ उससे पहले की रीडिंग पता थीं।",
  howTitle: "इसे कैसे नापते हैं",
  how: "साधारण अंदाज़ा यह है कि लोग उतना ही पानी इस्तेमाल करेंगे जितना पिछले पूरे दिन किया। जो अनुमान इससे बेहतर नहीं, उसका खास मोल नहीं। सेव किए गए अनुमान कभी नहीं बदलते।",
  leftOutWhy: "अगर बीच में पानी आया और किसी ने नहीं नापा, तो वह तुलना छोड़ दी जाती है, क्योंकि सही जवाब किसी को पता नहीं।",
};

export const accuracyTexts: Record<Language, AccuracyTexts> = { en, te, hi };
