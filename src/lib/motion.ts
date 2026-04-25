import anime from "animejs/lib/anime.es.js";

interface MotionOptions {
  duration?: number;
  delay?: number;
  translateY?: number;
}

export function animateEntrance(
  targets: unknown,
  reducedMotion: boolean,
  options: MotionOptions = {}
) {
  if (reducedMotion) {
    return;
  }

  anime.remove(targets);
  anime({
    targets,
    opacity: [0, 1],
    translateY: [options.translateY ?? 18, 0],
    duration: options.duration ?? 480,
    delay: options.delay ?? 0,
    easing: "easeOutCubic"
  });
}

export function animateStaggeredEntrance(
  targets: unknown,
  reducedMotion: boolean
) {
  if (reducedMotion) {
    return;
  }

  anime.remove(targets);
  anime({
    targets,
    opacity: [0, 1],
    translateY: [18, 0],
    duration: 420,
    delay: anime.stagger(48),
    easing: "easeOutQuad"
  });
}

export function animatePulse(
  target: unknown,
  reducedMotion: boolean,
  scale = 1.02
) {
  if (reducedMotion) {
    return;
  }

  anime.remove(target);
  anime({
    targets: target,
    scale: [1, scale, 1],
    duration: 260,
    easing: "easeOutQuad"
  });
}

export function animateFlash(
  target: unknown,
  reducedMotion: boolean,
  color = "rgba(186, 106, 63, 0.12)"
) {
  if (reducedMotion) {
    return;
  }

  anime.remove(target);
  anime({
    targets: target,
    backgroundColor: [color, "rgba(255,255,255,0.0)"],
    duration: 520,
    easing: "easeOutQuad"
  });
}
