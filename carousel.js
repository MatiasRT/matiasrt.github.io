(() => {
  const carousel = document.querySelector("[data-carousel]");
  if (!carousel) return;

  const slides = [...carousel.querySelectorAll("[data-carousel-slide]")];
  const dots = [...carousel.querySelectorAll("[data-carousel-dot]")];
  const counter = carousel.querySelector("[data-carousel-count]");
  const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
  const slideDuration = 6000;
  let activeIndex = 0;
  let timer;
  let paused = false;

  const showSlide = (nextIndex) => {
    activeIndex = (nextIndex + slides.length) % slides.length;
    slides.forEach((slide, index) => {
      const isActive = index === activeIndex;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
    });
    dots.forEach((dot, index) => {
      if (index === activeIndex) dot.setAttribute("aria-current", "true");
      else dot.removeAttribute("aria-current");
    });
    if (counter) {
      counter.innerHTML = `<strong>${String(activeIndex + 1).padStart(2, "0")}</strong><span> / ${String(slides.length).padStart(2, "0")}</span>`;
    }
  };

  const stopTimer = () => {
    window.clearTimeout(timer);
    timer = undefined;
  };

  const startTimer = () => {
    stopTimer();
    if (paused || motionPreference.matches || document.hidden || slides.length < 2) return;
    timer = window.setTimeout(() => {
      showSlide(activeIndex + 1);
      startTimer();
    }, slideDuration);
  };

  carousel.querySelectorAll("[data-carousel-direction]").forEach((button) => {
    button.addEventListener("click", () => {
      showSlide(activeIndex + Number(button.dataset.carouselDirection));
      startTimer();
    });
  });

  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => {
      showSlide(index);
      startTimer();
    });
  });

  let touchStart = null;
  carousel.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "touch" || event.target.closest("button, a")) {
      touchStart = null;
      return;
    }
    touchStart = { x: event.clientX, y: event.clientY };
  });
  carousel.addEventListener("pointerup", (event) => {
    if (!touchStart || event.pointerType !== "touch") return;
    const deltaX = event.clientX - touchStart.x;
    const deltaY = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    showSlide(activeIndex + (deltaX < 0 ? 1 : -1));
    startTimer();
  });
  carousel.addEventListener("pointercancel", () => { touchStart = null; });

  carousel.addEventListener("focusin", () => { paused = true; stopTimer(); });
  carousel.addEventListener("focusout", (event) => {
    if (!carousel.contains(event.relatedTarget)) { paused = false; startTimer(); }
  });
  document.addEventListener("visibilitychange", startTimer);
  motionPreference.addEventListener?.("change", startTimer);

  showSlide(0);
  startTimer();
})();
