"use client";

import { useEffect } from "react";

/** Forward to /th or /en based on the browser language (relative URL so it works under any base path). */
export function LanguageRedirect() {
  useEffect(() => {
    const lang = (navigator.languages?.[0] ?? navigator.language ?? "th").toLowerCase();
    window.location.replace(lang.startsWith("th") ? "th/" : "en/");
  }, []);
  return null;
}
