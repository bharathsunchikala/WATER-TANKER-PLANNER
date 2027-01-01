export function intent(text: string) {
  const q = text.toLowerCase();
  if (/quarter|పావు|चौथाई/.test(q)) return "quarter";
  if (/half|సగం|आधी|आधा/.test(q)) return "half";
  if (/track|where|ఎక్కడ|कहाँ|कहां|ट्रैक/.test(q)) return "track";
  if (/cheap|lowest|చౌక|తక్కువ ధర|सस्त/.test(q)) return "cheap";
  if (/book|order|బుక్|बुक/.test(q)) return "book";
  if (/water|remaining|level|నీళ్లు|నీరు|నీళ్ళు|సంపు|पानी|स्तर/.test(q)) return "water";
  return "unknown";
}
