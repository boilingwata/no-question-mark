(function () {
  const root = document.documentElement;
  const themeToggle = document.querySelector(".theme-toggle");
  const themeIcon = document.querySelector(".theme-toggle__icon");
  const themeText = document.querySelector(".theme-toggle__text");
  const copyButton = document.querySelector("[data-copy-link]");
  const copyStatus = document.querySelector(".copy-status");
  const titleMark = document.querySelector(".title-mark");
  const storageKey = "no-question-mark-theme";
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function readSavedTheme() {
    try {
      return localStorage.getItem(storageKey);
    } catch (error) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      localStorage.setItem(storageKey, theme);
    } catch (error) {
      // Theme still changes for the current page when storage is unavailable.
    }
  }

  function getInitialTheme() {
    const savedTheme = readSavedTheme();

    if (savedTheme === "light" || savedTheme === "dark") {
      return savedTheme;
    }

    return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
  }

  function setTheme(theme) {
    const isLight = theme === "light";

    root.dataset.theme = theme;

    if (themeToggle && themeIcon && themeText) {
      themeToggle.setAttribute("aria-pressed", String(isLight));
      themeToggle.setAttribute("aria-label", isLight ? "Switch to dark mode" : "Switch to light mode");
      themeIcon.textContent = isLight ? "☀" : "☾";
      themeText.textContent = isLight ? "Light" : "Dark";
    }
  }

  setTheme(getInitialTheme());

  themeToggle?.addEventListener("click", () => {
    const nextTheme = root.dataset.theme === "light" ? "dark" : "light";
    saveTheme(nextTheme);
    setTheme(nextTheme);
  });

  copyButton?.addEventListener("click", async () => {
    const link = copyButton.dataset.copyLink || "https://noquestionmark.net";

    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(link);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = link;
        textArea.setAttribute("readonly", "");
        textArea.style.position = "fixed";
        textArea.style.left = "-9999px";
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand("copy");
        textArea.remove();
      }

      if (copyStatus) {
        copyStatus.textContent = "Copied. Use responsibly, or at least theatrically.";
      }

      copyButton.textContent = "Copied";
      window.setTimeout(() => {
        copyButton.textContent = "Copy link";
        if (copyStatus) {
          copyStatus.textContent = "";
        }
      }, 2200);
    } catch (error) {
      if (copyStatus) {
        copyStatus.textContent = "Copy failed. The link is https://noquestionmark.net";
      }
    }
  });

  if (titleMark) {
    const markFrames = ["???", "...?", "-?", "??", "?????????", "?.", "?"];

    if (reducedMotion) {
      titleMark.textContent = markFrames[0];
    } else {
      let frameIndex = 0;
      let characterIndex = 0;
      let deleting = false;

      function typeMark() {
        const currentFrame = markFrames[frameIndex];

        titleMark.textContent = currentFrame.slice(0, characterIndex) || "?";

        if (!deleting && characterIndex < currentFrame.length) {
          characterIndex += 1;
          window.setTimeout(typeMark, 90);
          return;
        }

        if (!deleting) {
          deleting = true;
          window.setTimeout(typeMark, 650);
          return;
        }

        if (characterIndex > 1) {
          characterIndex -= 1;
          window.setTimeout(typeMark, 55);
          return;
        }

        deleting = false;
        frameIndex = (frameIndex + 1) % markFrames.length;
        characterIndex = 0;
        window.setTimeout(typeMark, 120);
      }

      typeMark();
    }
  }

  const revealElements = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window)) {
    revealElements.forEach((element) => element.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    {
      threshold: 0.14,
      rootMargin: "0px 0px -80px",
    }
  );

  revealElements.forEach((element) => observer.observe(element));
})();
