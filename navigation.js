(() => {
  const header = document.querySelector("[data-header]");
  const work = document.querySelector("#work");
  const workLink = document.querySelector("[data-work-link]");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  let frame = 0;

  function updateNavigation() {
    frame = 0;
    header?.toggleAttribute("data-scrolled", window.scrollY > 18);
    if (!workLink || !work || !header) return;
    if (work.getBoundingClientRect().top <= header.getBoundingClientRect().bottom + 48) {
      workLink.setAttribute("aria-current", "location");
    } else {
      workLink.removeAttribute("aria-current");
    }
  }

  function queueUpdate() {
    if (!frame) frame = requestAnimationFrame(updateNavigation);
  }

  window.addEventListener("scroll", queueUpdate, { passive: true });
  window.addEventListener("resize", queueUpdate, { passive: true });
  window.addEventListener("pageshow", queueUpdate);
  updateNavigation();

  if (!reducedMotion.matches && "IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        target.dataset.reveal = "visible";
        observer.unobserve(target);
      }
    }, { rootMargin: "0px 0px -3% 0px" });

    document.querySelectorAll("[data-reveal]").forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top < window.innerHeight) return;
      section.dataset.reveal = "pending";
      observer.observe(section);
    });

    function showFocusedSection(event) {
      const section = event.target instanceof Element && event.target.closest('[data-reveal="pending"]');
      if (!section) return;
      section.dataset.reveal = "visible";
      observer.unobserve(section);
    }

    document.addEventListener("focusin", showFocusedSection);
    reducedMotion.addEventListener("change", () => {
      if (!reducedMotion.matches) return;
      observer.disconnect();
      document.querySelectorAll('[data-reveal="pending"]').forEach((section) => {
        section.dataset.reveal = "visible";
      });
    });
  }

  document.querySelectorAll("[data-glass]").forEach((element) => {
    let glowFrame = 0;
    let x = 0;
    let y = 0;

    element.addEventListener("pointermove", (event) => {
      if (!finePointer.matches || reducedMotion.matches) return;
      x = event.clientX;
      y = event.clientY;
      if (glowFrame) return;

      glowFrame = requestAnimationFrame(() => {
        const rect = element.getBoundingClientRect();
        element.style.setProperty("--glint-x", (x - rect.left) + "px");
        element.style.setProperty("--glint-y", (y - rect.top) + "px");
        glowFrame = 0;
      });
    }, { passive: true });
  });
})();

document.querySelectorAll("details[data-demo]").forEach((demo) => {
  demo.addEventListener("toggle", () => {
    const slot = demo.querySelector(".video-slot");
    if (!slot) return;
    if (!demo.open) {
      slot.replaceChildren();
      return;
    }
    if (slot.firstChild) return;
    const source = new URL(demo.dataset.demo, window.location.href);
    if (source.origin !== "https://drive.google.com") return;
    const frame = document.createElement("iframe");
    frame.title = demo.dataset.title;
    frame.src = source.href;
    frame.loading = "lazy";
    frame.allowFullscreen = true;
    slot.append(frame);
  });
});
