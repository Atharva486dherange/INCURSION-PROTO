import { describe, expect, it } from "vitest";
import { matchingVoices } from "../lib/guideVoices";
const voice = (name: string, lang: string, localService = false) => ({ name, lang, voiceURI: name, localService, default: false }) as SpeechSynthesisVoice;
describe("guide voice selection", () => {
  it("prefers a natural matching voice and never selects another language", () => {
    const list = [voice("Basic", "en-IN", true), voice("Aria Natural", "en-US"), voice("Hindi", "hi-IN")];
    expect(matchingVoices(list, "en-IN").map((v) => v.name)).toEqual(["Aria Natural", "Basic"]);
    expect(matchingVoices(list, "mr-IN")).toEqual([]);
  });
});
