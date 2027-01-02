import { useLayoutEffect, useRef, useState } from "react";

type Status = "ready" | "loading" | "playing" | "paused" | "ended" | "error";

export function useVoicePlayback() {
  const audio = useRef<HTMLAudioElement>(null);
  const attempt = useRef(0);
  const [status, setStatus] = useState<Status>("ready");

  useLayoutEffect(() => {
    const player = audio.current;
    return () => { if (player && !player.paused) player.pause(); };
  }, []);

  function stop() {
    attempt.current += 1;
    const player = audio.current;
    if (player) {
      player.pause();
      if (player.readyState > 0) player.currentTime = 0;
    }
    setStatus("ready");
  }

  function play(restart = false) {
    const player = audio.current;
    if (!player) return;
    if (status === "error") player.load();
    if (restart && player.readyState > 0) player.currentTime = 0;
    const ticket = ++attempt.current;
    setStatus("loading");
    void player.play().catch(() => {
      if (attempt.current === ticket && audio.current === player) setStatus("error");
    });
  }

  function pause() {
    attempt.current += 1;
    audio.current?.pause();
    setStatus("paused");
  }

  return {
    status, play, pause, stop,
    audioProps: {
      ref: audio,
      onPlaying: () => setStatus("playing"),
      onWaiting: () => { if (audio.current && !audio.current.paused) setStatus("loading"); },
      onEnded: () => setStatus("ended"),
      onError: () => setStatus("error"),
    },
  };
}
