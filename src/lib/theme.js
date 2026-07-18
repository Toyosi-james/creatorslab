export const THEME_STORAGE_KEY = "creatorslab-theme";

export function getStoredTheme() {
  return "dark";
}

export function applyTheme(_theme = "dark") {
  if (typeof document === "undefined") return;
  document.documentElement.classList.remove("light");
  document.documentElement.classList.add("dark");
}
