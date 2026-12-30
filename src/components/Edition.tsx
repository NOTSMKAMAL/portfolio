"use client";

import { useCallback, useEffect, useRef, useState } from "react";

function loadFonts(edition: string) {
  const faces = edition === "light"
    ? ['800 1em "EB Garamond"', 'italic 1em "EB Garamond"', "1em Archivo", "1em Syncopate"]
    : ["800 1em Tektur", ...[400, 500, 600, 700].map(w => w + ' 1em "Chakra Petch"')];
  return Promise.allSettled(faces.map(face => document.fonts.load(face)));
}

function warmFonts() {
  void loadFonts(document.documentElement.dataset.edition === "dark" ? "light" : "dark");
}

export function Edition() {
  const [edition, setEdition] = useState<string | null>(null);
  const latest = useRef(0);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(entries => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio < 0.35) continue;
        observer.unobserve(target);
        if (reduced.matches) continue;
        target.classList.add("play");
        const kind = target.getAttribute("data-motion");
        const duration = kind === "soccer" ? 2600 : kind === "job" ? 1800 : 1200;
        setTimeout(() => target.classList.remove("play"), duration);
      }
    }, { threshold: 0.35 });
    document.querySelectorAll("[data-motion]").forEach(element => observer.observe(element));
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    const system = matchMedia("(prefers-color-scheme: dark)");
    function sync() {
      setEdition(document.documentElement.dataset.edition ?? "light");
    }
    function followSystem() {
      try {
        if (["dark", "light"].includes(localStorage.getItem("edition") ?? "")) return;
      } catch { /* Storage may be unavailable. */ }
      document.documentElement.dataset.edition = system.matches ? "dark" : "light";
      sync();
    }
    sync();
    system.addEventListener("change", followSystem);
    return () => system.removeEventListener("change", followSystem);
  }, []);

  const select = useCallback(async (value: string) => {
    const request = ++latest.current;
    const changing = document.documentElement.dataset.edition !== value;
    if (changing) {
      await Promise.race([loadFonts(value), new Promise(resolve => setTimeout(resolve, 800))]);
      if (request !== latest.current) return;
    }
    const apply = () => {
      if (request !== latest.current) return;
      document.documentElement.removeAttribute("data-opening");
      document.documentElement.setAttribute("data-edition", value);
      setEdition(value);
      try { localStorage.setItem("edition", value); } catch { /* Keep the selection for this page. */ }
    };
    if (changing && document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.startViewTransition(apply);
    } else {
      apply();
    }
  }, []);

  useEffect(() => {
    document.dispatchEvent(new Event("edition-ready"));
    const pending = document.documentElement.dataset.pendingEdition;
    delete document.documentElement.dataset.pendingEdition;
    if (pending === "light" || pending === "dark") void select(pending);
  }, [select]);

  return <div className="choice">
    <em>Choose an edition</em>
    <div className="switch" role="group" aria-label="Choose an edition" onPointerEnter={warmFonts} onFocus={warmFonts}>
      {["light", "dark"].map(value =>
        <button key={value} value={value} aria-pressed={edition === value} onClick={() => select(value)}>
          {value === "dark" ? "Dark" : "Light"}
        </button>)}
    </div>
  </div>;
}
