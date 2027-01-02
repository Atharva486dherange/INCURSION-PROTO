import scripts from "./voiceScripts.json";

export type VoiceTopic = keyof typeof scripts;
export type GuideLanguage = keyof typeof scripts.welcome;

export const voiceScripts = scripts;
export const voiceTopic = (topic: VoiceTopic, language: GuideLanguage) =>
  import.meta.env.BASE_URL + "audio/" + topic + "_" + language + ".mp3";

export function topicsFor(path: string, search: string): readonly VoiceTopic[] {
  if (path === "/") return ["introduction", "welcome", "faq"];
  if (path === "/profile") {
    const step = new URLSearchParams(search).get("step");
    return step === "2" ? ["personal", "occupation", "income", "matching"] : ["personal", "location", "age"];
  }
  if (path === "/profile/review") return ["matching", "results"];
  if (path === "/schemes") return ["results", "eligibility", "documents"];
  if (path.startsWith("/schemes/")) return ["eligibility", "documents", "procedure", "application"];
  if (path === "/documents") return ["documents", "application", "procedure"];
  if (path === "/readiness") return ["confirmation", "application", "procedure"];
  if (path === "/help") return ["faq", "introduction"];
  return ["introduction", "matching", "faq"];
}

export const voiceLabels = {
  en: {
    title: "Citizen Voice Guide", open: "Open Citizen Voice Guide", close: "Close guide",
    language: "Guide language", topic: "Guidance topic", play: "Play", pause: "Pause",
    replay: "Replay", stop: "Stop", mute: "Mute", unmute: "Unmute",
    ready: "Ready to play", loading: "Loading audio", playing: "Playing", paused: "Paused",
    ended: "Finished", error: "Audio unavailable. Read the guidance below or try again.",
    credit: "Synthesized voice by Mithi",
  },
  hi: {
    title: "नागरिक आवाज़ मार्गदर्शिका", open: "आवाज़ मार्गदर्शिका खोलें", close: "मार्गदर्शिका बंद करें",
    language: "मार्गदर्शिका की भाषा", topic: "मार्गदर्शन का विषय", play: "चलाएँ", pause: "रोकें",
    replay: "फिर से चलाएँ", stop: "बंद करें", mute: "आवाज़ बंद करें", unmute: "आवाज़ चालू करें",
    ready: "सुनने के लिए तैयार", loading: "ऑडियो लोड हो रहा है", playing: "चल रहा है", paused: "रुका हुआ",
    ended: "पूरा हुआ", error: "ऑडियो उपलब्ध नहीं है। नीचे पढ़ें या फिर कोशिश करें।",
    credit: "मिथी से बनाई गई आवाज़",
  },
  mr: {
    title: "नागरिक आवाज मार्गदर्शक", open: "आवाज मार्गदर्शक उघडा", close: "मार्गदर्शक बंद करा",
    language: "मार्गदर्शकाची भाषा", topic: "मार्गदर्शनाचा विषय", play: "ऐका", pause: "थांबवा",
    replay: "पुन्हा ऐका", stop: "बंद करा", mute: "आवाज बंद करा", unmute: "आवाज सुरू करा",
    ready: "ऐकण्यासाठी तयार", loading: "ध्वनी लोड होत आहे", playing: "सुरू आहे", paused: "थांबले आहे",
    ended: "पूर्ण झाले", error: "ध्वनी उपलब्ध नाही. खालील मजकूर वाचा किंवा पुन्हा प्रयत्न करा.",
    credit: "मिथीने तयार केलेला आवाज",
  },
} as const;
