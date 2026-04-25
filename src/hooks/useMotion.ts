import { useEffect, useRef, useState } from "react";
import { animateEntrance, animateStaggeredEntrance } from "../lib/motion";

export function useReducedMotion() {
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(mediaQuery.matches);

    update();
    mediaQuery.addEventListener("change", update);

    return () => mediaQuery.removeEventListener("change", update);
  }, []);

  return reducedMotion;
}

export function usePanelMotion<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!ref.current) {
      return;
    }

    animateEntrance(ref.current, reducedMotion);
  }, [reducedMotion]);

  return ref;
}

export function useStaggeredMotion<T extends HTMLElement>(deps: unknown[] = []) {
  const ref = useRef<T | null>(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (!ref.current) {
      return;
    }

    const targets = ref.current.querySelectorAll("[data-animate-item]");
    animateStaggeredEntrance(targets, reducedMotion);
  }, [reducedMotion, ...deps]);

  return ref;
}
