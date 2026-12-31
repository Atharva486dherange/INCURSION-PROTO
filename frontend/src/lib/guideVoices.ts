/** Browser voices vary by operating system. Prefer a matching natural voice when available. */
export function matchingVoices(voices: SpeechSynthesisVoice[], language: string): SpeechSynthesisVoice[] {
  const prefix = language.toLowerCase().split("-")[0];
  const score = (voice: SpeechSynthesisVoice) =>
    (/natural|neural|enhanced|premium|google|aria|jenny|samantha/i.test(voice.name) ? 8 : 0) +
    (voice.lang.toLowerCase() === language.toLowerCase() ? 4 : 0) + (voice.localService ? 1 : 0);
  return voices.filter((voice) => voice.lang.toLowerCase().split(/[-_]/)[0] === prefix)
    .sort((a, b) => score(b) - score(a) || a.name.localeCompare(b.name));
}
export function readVoicePreference(language: string): string {
  try { return localStorage.getItem("nagriksetu_voice_" + language) ?? ""; } catch { return ""; }
}
export function saveVoicePreference(language: string, uri: string) {
  try { localStorage.setItem("nagriksetu_voice_" + language, uri); } catch { /* Optional preference. */ }
}
