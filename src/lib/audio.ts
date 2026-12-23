export function speakBritishFallback(text: string, rate = 0.95) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-GB";
  utterance.rate = rate;

  const voices = window.speechSynthesis.getVoices();
  const ukVoice =
    voices.find((v) => v.lang === "en-GB") ||
    voices.find((v) => v.lang.startsWith("en-GB")) ||
    voices.find((v) => v.lang.startsWith("en"));

  if (ukVoice) utterance.voice = ukVoice;
  window.speechSynthesis.speak(utterance);
}

export async function playWordAudio(options: {
  word: string;
  audioUkUrl?: string;
  audioFallbackUrl?: string;
}) {
  const candidates = [options.audioUkUrl, options.audioFallbackUrl].filter(
    (u): u is string => Boolean(u && u.trim())
  );

  for (const url of candidates) {
    try {
      const audio = new Audio(url);
      await audio.play();
      return;
    } catch {
      // Try next fallback
    }
  }

  speakBritishFallback(options.word, 0.9);
}