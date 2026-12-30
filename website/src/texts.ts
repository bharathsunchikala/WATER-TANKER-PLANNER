// The fixed texts of the website. The answers come from the server (app/texts.py).
// The Telugu and Hindi must be checked by a native speaker before the link is shared (SPEC.md, D4).

import type { Language } from "./api";

export const languages: { code: Language; name: string }[] = [
  { code: "en", name: "English" },
  { code: "te", name: "తెలుగు" },
  { code: "hi", name: "हिन्दी" },
];

const en = {
  question: "When will the water run out, and when must we book a tanker?",
  demo: "Demo building with made-up numbers",
  building: "Your building",
  feet: "feet",
  litres: "litres",
  oldLevel: "Old level",
  bookHere: "Book a tanker",
  pumpStops: "Pump stops here",
  tryTitle: "Be the watchman",
  tryIntro: "Tap a message and watch the water. You can also type your own, in Telugu, Hindi or English.",
  you: "You",
  app: "App",
  yourMessage: "Your message",
  send: "Send",
  startAgain: "Start again",
  failed: "The message did not go through. Check your connection and send it again.",
  loading: "Measuring the water…",
  notLoaded: "The water level could not be loaded.",
  tryAgain: "Try again",
  oldScreen: "No connection. This may be a few minutes old.",
  startedAgain: "The demo started again, because 12 hours have passed. Please send your message once more.",
  noBuilding: "This link does not belong to a building. Ask your committee for the right one.",
  howTitle: "How it works",
  how: [
    "The watchman reports the water level, tankers and tap water.",
    "The app learns how much water the building uses in a day, and how long tankers really take to come.",
    "It says by when to book, with 12 hours to spare.",
  ],
  official: "This is a personal project, not an official HMWSSB service. It never books a tanker by itself.",
  privacy: "What you type here is not saved. Your copy of the demo stays in this browser.",
  code: "Code on GitHub",
  morePages: "More pages",
  accuracyLink: "How good are the forecasts?",
  tankersLink: "Tanker bookings in Kondapur",
  committeeLink: "Committee login",
};

export type Texts = typeof en;

const te: Texts = {
  question: "నీళ్లు ఎప్పుడు అయిపోతాయి, ట్యాంకర్ ఎప్పటిలోపు బుక్ చేయాలి?",
  demo: "డెమో భవనం, ఇవి నిజమైన అంకెలు కావు",
  building: "మీ భవనం",
  feet: "అడుగులు",
  litres: "లీటర్లు",
  oldLevel: "పాత మట్టం",
  bookHere: "బుక్ చేయండి",
  pumpStops: "ఇక్కడ పంపు ఆగుతుంది",
  tryTitle: "మీరే వాచ్‌మన్ అనుకోండి",
  tryIntro: "ఒక సందేశాన్ని నొక్కి నీటి మట్టం చూడండి. తెలుగు, హిందీ లేదా ఇంగ్లీషులో మీరే రాయవచ్చు.",
  you: "మీరు",
  app: "యాప్",
  yourMessage: "మీ సందేశం",
  send: "పంపండి",
  startAgain: "మళ్లీ మొదలుపెట్టండి",
  failed: "సందేశం వెళ్లలేదు. మీ ఇంటర్నెట్ చూసి మళ్లీ పంపండి.",
  loading: "నీటి మట్టం చూస్తోంది…",
  notLoaded: "నీటి మట్టం చూపించలేకపోయాము.",
  tryAgain: "మళ్లీ ప్రయత్నించండి",
  oldScreen: "ఇంటర్నెట్ లేదు. ఇది కొన్ని నిమిషాల పాతది కావచ్చు.",
  startedAgain: "12 గంటలు దాటడంతో డెమో మళ్లీ మొదలైంది. దయచేసి మీ సందేశాన్ని మళ్లీ పంపండి.",
  noBuilding: "ఈ లింక్ ఏ భవనానికీ చెందదు. సరైన లింక్ కోసం మీ కమిటీని అడగండి.",
  howTitle: "ఇది ఎలా పనిచేస్తుంది",
  how: [
    "వాచ్‌మన్ నీటి మట్టం, ట్యాంకర్లు, నల్లా నీళ్ల గురించి చెబుతారు.",
    "భవనం రోజుకు ఎన్ని నీళ్లు వాడుతుందో, ట్యాంకర్లు రావడానికి నిజంగా ఎంత సమయం పడుతుందో యాప్ నేర్చుకుంటుంది.",
    "12 గంటల ముందు జాగ్రత్తతో, ఎప్పటిలోపు బుక్ చేయాలో చెబుతుంది.",
  ],
  official: "ఇది వ్యక్తిగత ప్రాజెక్ట్, HMWSSB అధికారిక సేవ కాదు. ఇది తనంతట తాను ట్యాంకర్ బుక్ చేయదు.",
  privacy: "మీరు ఇక్కడ రాసేది సేవ్ కాదు. మీ డెమో కాపీ ఈ బ్రౌజర్‌లోనే ఉంటుంది.",
  code: "GitHub లో కోడ్",
  morePages: "మరిన్ని పేజీలు",
  accuracyLink: "అంచనాలు ఎంత సరిగ్గా ఉన్నాయి?",
  tankersLink: "కొండాపూర్‌లో ట్యాంకర్ బుకింగ్‌లు",
  committeeLink: "కమిటీ లాగిన్",
};

const hi: Texts = {
  question: "पानी कब खत्म होगा, और टैंकर कब तक बुक करना है?",
  demo: "डेमो इमारत, ये असली आंकड़े नहीं हैं",
  building: "आपकी इमारत",
  feet: "फीट",
  litres: "लीटर",
  oldLevel: "पुराना स्तर",
  bookHere: "बुक करें",
  pumpStops: "यहाँ पंप रुकता है",
  tryTitle: "आप चौकीदार बनिए",
  tryIntro: "कोई संदेश दबाइए और पानी का स्तर देखिए। आप तेलुगु, हिंदी या अंग्रेज़ी में खुद भी लिख सकते हैं।",
  you: "आप",
  app: "ऐप",
  yourMessage: "आपका संदेश",
  send: "भेजें",
  startAgain: "फिर से शुरू करें",
  failed: "संदेश नहीं पहुँचा। अपना इंटरनेट देखें और फिर से भेजें।",
  loading: "पानी का स्तर देख रहे हैं…",
  notLoaded: "पानी का स्तर नहीं दिखा सके।",
  tryAgain: "फिर कोशिश करें",
  oldScreen: "इंटरनेट नहीं है। यह कुछ मिनट पुराना हो सकता है।",
  startedAgain: "12 घंटे बीत गए, इसलिए डेमो फिर से शुरू हुआ। कृपया अपना संदेश फिर से भेजें।",
  noBuilding: "यह लिंक किसी इमारत का नहीं है। सही लिंक अपनी कमेटी से माँगें।",
  howTitle: "यह कैसे काम करता है",
  how: [
    "चौकीदार पानी का स्तर, टैंकर और नल के पानी की खबर देता है।",
    "ऐप सीखता है कि इमारत रोज़ कितना पानी इस्तेमाल करती है, और टैंकर आने में सच में कितना समय लगता है।",
    "12 घंटे की गुंजाइश रखकर बताता है कि कब तक बुक करना है।",
  ],
  official: "यह एक निजी प्रोजेक्ट है, HMWSSB की सरकारी सेवा नहीं। यह खुद कभी टैंकर बुक नहीं करता।",
  privacy: "आप यहाँ जो लिखते हैं, वह सेव नहीं होता। डेमो की आपकी कॉपी इसी ब्राउज़र में रहती है।",
  code: "GitHub पर कोड",
  morePages: "और पेज",
  accuracyLink: "अनुमान कितने सही हैं?",
  tankersLink: "कोंडापुर में टैंकर बुकिंग",
  committeeLink: "कमेटी लॉगिन",
};

export const texts: Record<Language, Texts> = { en, te, hi };

// Each example is a message the rules understand, with its meaning for people who can't read it
export const examples: Record<Language, { message: string; meaning?: string }[]> = {
  en: [
    { message: "sump lo 4 feet neellu unnayi", meaning: "4 feet of water in the sump" },
    { message: "tanker vachindi 10000 litres", meaning: "A tanker came with 10,000 litres" },
    { message: "neellu ayipoyayi", meaning: "The water has finished" },
    { message: "tanker book chesanu", meaning: "I booked a tanker" },
    { message: "nalla neellu vachayi", meaning: "Tap water came" },
  ],
  te: [
    { message: "సంపులో 4 అడుగుల నీళ్లు ఉన్నాయి" },
    { message: "ట్యాంకర్ వచ్చింది 10000 లీటర్లు" },
    { message: "నీళ్లు అయిపోయాయి" },
    { message: "ట్యాంకర్ బుక్ చేశాను" },
    { message: "నల్లా నీళ్లు వచ్చాయి" },
  ],
  hi: [
    { message: "टंकी में 4 फीट पानी है" },
    { message: "टैंकर आ गया 10000 लीटर" },
    { message: "पानी खत्म हो गया" },
    { message: "टैंकर बुक किया" },
    { message: "नल का पानी आया" },
  ],
};
