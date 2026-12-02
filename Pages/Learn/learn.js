/**
 * ZAIDI JEWELERS — LEARN PAGE INTERACTIVITY
 * 1. Hero bottom-center arrow smooth auto-scroll to Section 1
 * 2. Interactive "Which route sounds most like you?" signpost selector
 */
document.addEventListener("DOMContentLoaded", () => {
  // 1. Hero Scroll-Down Arrow
  const heroScrollBtn = document.getElementById("heroScrollDownBtn");
  if (heroScrollBtn) {
    heroScrollBtn.addEventListener("click", () => {
      const targetSelector = heroScrollBtn.getAttribute("data-scroll-target");
      const targetSection = targetSelector ? document.querySelector(targetSelector) : null;
      if (targetSection) {
        targetSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    });
  }

  // 2. Dynamic Route Signpost ("Which route sounds most like you?")
  const routeOptionButtons = document.querySelectorAll(".route-option");
  const primaryCta = document.getElementById("signpost-primary-cta");
  const primaryCtaLabel = document.getElementById("signpost-primary-cta-label");
  const ctaNote = document.getElementById("signpost-cta-note");

  routeOptionButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const selectedRoute = btn.getAttribute("data-route");
      const newLabel = btn.getAttribute("data-cta-label");
      const newHref = btn.getAttribute("data-cta-href");
      const newNote = btn.getAttribute("data-cta-note");

      // Update active visual & ARIA state across all 3 route cards
      routeOptionButtons.forEach((optionBtn) => {
        const isMatch = optionBtn.getAttribute("data-route") === selectedRoute;
        const statusIcon = optionBtn.querySelector(".route-option-icon");

        optionBtn.classList.toggle("is-selected", isMatch);
        optionBtn.setAttribute("aria-pressed", isMatch ? "true" : "false");

        if (statusIcon) {
          statusIcon.textContent = isMatch ? "check_circle" : "radio_button_unchecked";
        }
      });

      // Update dynamic CTA button below options
      if (primaryCta && newHref) {
        primaryCta.setAttribute("href", newHref);
      }
      if (primaryCtaLabel && newLabel) {
        primaryCtaLabel.textContent = newLabel;
      }
      if (ctaNote && newNote) {
        ctaNote.textContent = newNote;
      }
    });
  });
});