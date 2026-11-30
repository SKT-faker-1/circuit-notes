"use strict";

(() => {
  const frame = document.querySelector(".hero-frame");
  if (!frame) return;

  const controls = frame.querySelector(".hero-controls");
  const motionButton = controls.querySelector(".hero-motion");
  const dots = [...controls.querySelectorAll(".hero-dot")];
  const slides = [...frame.querySelectorAll(".hero-slide")];
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let current = 0;
  let playing = !reducedMotion.matches;
  let hovered = window.matchMedia("(hover: hover)").matches && frame.matches(":hover");
  let inView = !("IntersectionObserver" in window);
  let timer;
  let animations = [];

  function isReady(slide) {
    return slide.complete && slide.naturalWidth > 0;
  }

  function stopTransition() {
    for (const animation of animations) {
      animation.onfinish = null;
      animation.cancel();
    }
    animations = [];
    for (const slide of slides) slide.classList.remove("is-leaving");
  }

  function showSlide(index) {
    if (index === current || !isReady(slides[index])) return;
    stopTransition();
    const previous = slides[current];
    const next = slides[index];
    const forward = index === (current + 1) % slides.length;
    const offset = forward ? "100%" : "-100%";
    const exit = forward ? "-100%" : "100%";

    previous.classList.remove("is-current");
    next.classList.add("is-current");
    dots[current].setAttribute("aria-pressed", "false");
    dots[index].setAttribute("aria-pressed", "true");
    current = index;

    if (reducedMotion.matches || !next.animate) return;
    previous.classList.add("is-leaving");
    const timing = { duration: 640, easing: "cubic-bezier(.25,.65,.35,1)" };
    const outgoing = previous.animate([{ transform: "translateX(0)" }, { transform: `translateX(${exit})` }], timing);
    const incoming = next.animate([{ transform: `translateX(${offset})` }, { transform: "translateX(0)" }], timing);
    outgoing.onfinish = () => previous.classList.remove("is-leaving");
    animations = [outgoing, incoming];
  }

  function schedule() {
    window.clearTimeout(timer);
    if (!playing || hovered || !inView || document.hidden || frame.closest("[hidden]")) return;
    timer = window.setTimeout(() => {
      for (let step = 1; step < slides.length; step++) {
        const next = (current + step) % slides.length;
        if (!isReady(slides[next])) continue;
        showSlide(next);
        break;
      }
      schedule();
    }, 5600);
  }

  function setPlaying(value) {
    playing = value;
    motionButton.dataset.playing = String(playing);
    motionButton.setAttribute("aria-label", playing ? "暂停图片轮播" : "播放图片轮播");
    schedule();
  }

  for (const [index, slide] of slides.entries()) {
    const dot = dots[index];
    dot.disabled = !isReady(slide);
    slide.addEventListener("load", () => { dot.disabled = false; });
    dot.addEventListener("click", () => {
      setPlaying(false);
      showSlide(index);
    });
  }

  motionButton.addEventListener("click", () => setPlaying(!playing));
  frame.addEventListener("pointerenter", event => {
    if (event.pointerType !== "mouse") return;
    hovered = true;
    schedule();
  });
  frame.addEventListener("pointerleave", event => {
    if (event.pointerType !== "mouse") return;
    hovered = false;
    schedule();
  });
  frame.addEventListener("focusin", event => {
    if (event.target.matches(":focus-visible")) setPlaying(false);
  });
  reducedMotion.addEventListener?.("change", event => {
    if (!event.matches) return;
    stopTransition();
    setPlaying(false);
  });
  document.addEventListener("visibilitychange", schedule);
  window.addEventListener("hashchange", schedule);

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.2;
      schedule();
    }, { threshold: 0.2 });
    observer.observe(frame);
  }
  controls.hidden = false;
  setPlaying(playing);
})();
