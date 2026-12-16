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
