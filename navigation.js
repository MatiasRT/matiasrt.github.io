(() => {
  const sidebar = document.querySelector("#site-sidebar");
  const toggle = document.querySelector(".sidebar-toggle");
  if (!sidebar || !toggle) return;

  const mobileViewport = window.matchMedia("(max-width: 680px)");
  const backdrop = document.createElement("button");
  backdrop.className = "nav-backdrop";
  backdrop.type = "button";
  backdrop.setAttribute("aria-label", "Close section menu");
  document.body.insertBefore(backdrop, sidebar);

  const setOpen = (isOpen, restoreFocus = false) => {
    sidebar.classList.toggle("is-open", isOpen);
    document.body.classList.toggle("sidebar-open", isOpen);
    toggle.setAttribute("aria-expanded", String(isOpen));
    toggle.setAttribute("aria-label", isOpen ? "Close section menu" : "Open section menu");
    if (isOpen) sidebar.querySelector("a")?.focus();
    else if (restoreFocus) toggle.focus();
  };

  toggle.addEventListener("click", () => {
    setOpen(!sidebar.classList.contains("is-open"));
  });
  backdrop.addEventListener("click", () => setOpen(false, true));
  sidebar.querySelectorAll(".sidebar-nav a").forEach((link) => {
    link.addEventListener("click", () => setOpen(false));
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar.classList.contains("is-open")) {
      setOpen(false, true);
    }
  });
  mobileViewport.addEventListener?.("change", (event) => {
    if (!event.matches) setOpen(false);
  });
})();

(() => {
  const reader = document.createElement("div");
  reader.className = "portfolio-reader";
  reader.setAttribute("aria-hidden", "true");
  reader.innerHTML = `
    <button class="portfolio-reader-backdrop" type="button" aria-label="Close page"></button>
    <section class="portfolio-reader-panel" role="dialog" aria-modal="true" aria-labelledby="portfolio-reader-title" tabindex="-1">
      <header class="portfolio-reader-toolbar">
        <h2 id="portfolio-reader-title">Portfolio page</h2>
        <button class="portfolio-reader-close" type="button" aria-label="Close page">×</button>
      </header>
      <div class="portfolio-reader-content" aria-live="polite"></div>
    </section>`;
  document.body.append(reader);

  const panel = reader.querySelector(".portfolio-reader-panel");
  const content = reader.querySelector(".portfolio-reader-content");
  const title = reader.querySelector("#portfolio-reader-title");
  const closeButton = reader.querySelector(".portfolio-reader-close");
  const backdrop = reader.querySelector(".portfolio-reader-backdrop");
  const cache = new Map();
  let opener = null;

  const closeReader = (restoreFocus = true) => {
    if (!reader.classList.contains("is-open")) return;
    reader.classList.remove("is-open");
    reader.setAttribute("aria-hidden", "true");
    document.body.classList.remove("portfolio-reader-open");
    if (restoreFocus) opener?.focus();
  };

  const resolveAssetUrls = (root, baseUrl) => {
    root.querySelectorAll("[src], [poster]").forEach((element) => {
      for (const attribute of ["src", "poster"]) {
        const value = element.getAttribute(attribute);
        if (value) element.setAttribute(attribute, new URL(value, baseUrl).href);
      }
    });
    root.querySelectorAll("a[href]").forEach((link) => {
      const value = link.getAttribute("href");
      if (value && !value.startsWith("#") && !/^(mailto:|tel:|javascript:)/i.test(value)) {
        link.href = new URL(value, baseUrl).href;
      }
    });
  };

  const loadPage = async (url, sourceLink) => {
    if (!reader.classList.contains("is-open")) opener = sourceLink || opener;
    reader.classList.add("is-open");
    reader.setAttribute("aria-hidden", "false");
    document.body.classList.add("portfolio-reader-open");
    title.textContent = "Loading…";
    content.innerHTML = '<p class="portfolio-reader-status">Loading page…</p>';
    closeButton.focus();

    try {
      let page = cache.get(url.href);
      if (!page) {
        page = fetch(url.href).then(async (response) => {
          if (!response.ok) throw new Error(`Page request failed (${response.status})`);
          return response.text();
        });
        cache.set(url.href, page);
      }

      const markup = await page;
      const parsed = new DOMParser().parseFromString(markup, "text/html");
      const article = parsed.querySelector(".site-main article.page, main article.page, article.page");
      if (!article) throw new Error("The linked page content could not be found.");

      const pageTitle = article.querySelector(".page-title, h1")?.textContent?.trim() || "Portfolio page";
      const clonedArticle = document.importNode(article, true);
      resolveAssetUrls(clonedArticle, url);
      const pageMain = document.createElement("main");
      pageMain.className = "site-main reader-main";
      pageMain.append(clonedArticle);
      title.textContent = pageTitle;
      content.replaceChildren(pageMain);
      window.initYouTubeGalleries?.(pageMain);
      content.scrollTop = 0;
    } catch (error) {
      cache.delete(url.href);
      title.textContent = "Page unavailable";
      const message = document.createElement("p");
      message.className = "portfolio-reader-status";
      message.textContent = "This page could not be loaded. Close this panel and try again.";
      content.replaceChildren(message);
      console.error("Could not open portfolio page in reader:", error);
    }
  };

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

    let destination;
    try {
      destination = new URL(link.href, window.location.href);
    } catch {
      return;
    }
    if (destination.origin !== window.location.origin || !destination.pathname.toLowerCase().endsWith(".html") || /(^|\/)index\.html$/i.test(destination.pathname)) return;

    event.preventDefault();
    void loadPage(destination, link);
  });

  closeButton.addEventListener("click", () => closeReader());
  backdrop.addEventListener("click", () => closeReader());
  document.addEventListener("keydown", (event) => {
    if (!reader.classList.contains("is-open")) return;
    if (event.key === "Escape") closeReader();
    if (event.key === "Tab") {
      const focusable = [...panel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')];
      const first = focusable[0] || closeButton;
      const last = focusable[focusable.length - 1] || closeButton;
      if (!panel.contains(document.activeElement)) {
        event.preventDefault();
        closeButton.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });
})();
