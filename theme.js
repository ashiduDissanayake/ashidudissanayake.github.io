(() => {
  const storageKey = "ashidu-colour-mode";
  const systemMode = window.matchMedia("(prefers-color-scheme: dark)");
  const root = document.documentElement;
  let savedMode;
  let control;

  function readMode() {
    try {
      const mode = window.localStorage.getItem(storageKey);
      return mode === "light" || mode === "dark" ? mode : undefined;
    } catch {
      return undefined;
    }
  }

  function applyMode() {
    const mode = savedMode ?? (systemMode.matches ? "dark" : "light");
    root.dataset.mode = mode;

    if (control) {
      const label = mode === "dark" ? "Switch to light mode" : "Switch to dark mode";
      control.setAttribute("aria-label", label);
      control.title = label;
    }
  }

  savedMode = readMode();
  applyMode();
  systemMode.addEventListener("change", applyMode);

  window.addEventListener("storage", (event) => {
    if (event.key === storageKey || event.key === null) {
      savedMode = readMode();
      applyMode();
    }
  });

  document.addEventListener("DOMContentLoaded", () => {
    control = document.querySelector(".theme-control");
    applyMode();
    control.hidden = false;

    control.addEventListener("click", () => {
      savedMode = root.dataset.mode === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(storageKey, savedMode);
      } catch {
        // The chosen mode still works on this page without storage.
      }
      applyMode();
    });
  });
})();
