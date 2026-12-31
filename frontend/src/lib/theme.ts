export type ThemePreference = "system" | "light" | "dark";
export function getThemePreference(): ThemePreference {
  try {
    const value = localStorage.getItem("setu-theme");
    return value === "light" || value === "dark" ? value : "system";
  } catch { return "system"; }
}
export function applyTheme(preference: ThemePreference, persist = true) {
  const dark = preference === "dark" || (preference === "system" && window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  if (persist) {
    try { localStorage.setItem("setu-theme", preference); } catch { /* Optional preference. */ }
  }
  window.dispatchEvent(new Event("nagriksetu:theme"));
}
export function watchSystemTheme() {
  const media = window.matchMedia?.("(prefers-color-scheme: dark)");
  if (!media) return () => {};
  const update = () => { if (getThemePreference() === "system") applyTheme("system", false); };
  update();
  media.addEventListener?.("change", update);
  return () => media.removeEventListener?.("change", update);
}
