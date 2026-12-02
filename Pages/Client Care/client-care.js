/* ==========================================================================
   ZAIDI CLIENT CARE — PAGE CONTROLLER (client-care.js)
   Single clean initialization entry point with modular section controllers.
   ========================================================================== */

(function () {
  "use strict";

  const SELECTORS = {
    hero: ".zaidi-client-care-hero",
    directory: ".zaidi-care-directory",
    warranty: ".zaidi-warranty-service-notes",
    serviceRequest: ".zaidi-service-request"
  };

  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function smoothScrollToHash(hash, focusTarget) {
    if (!hash || hash === "#" || hash.charAt(0) !== "#") {
      return false;
    }

    const target = document.querySelector(hash);
    if (!target) {
      return false;
    }

    target.scrollIntoView({ behavior: "smooth", block: "start" });

    if (focusTarget && typeof target.focus === "function") {
      if (!target.hasAttribute("tabindex")) {
        target.setAttribute("tabindex", "-1");
      }
      target.focus({ preventScroll: true });
    }

    return true;
  }

  function dispatchSectionEvent(element, eventName, detail) {
    element.dispatchEvent(
      new CustomEvent(eventName, {
        bubbles: true,
        detail: detail || {}
      })
    );
  }

  /* ------------------------------------------------------------------------
     1. Hero Section
     ------------------------------------------------------------------------ */
  function initHeroSection() {
    const section = document.querySelector(SELECTORS.hero);
    if (!section) return;

    const anchorLinks = section.querySelectorAll('a[href^="#"]');
    anchorLinks.forEach((link) => {
      link.addEventListener("click", (event) => {
        const href = link.getAttribute("href");
        if (smoothScrollToHash(href, true)) {
          event.preventDefault();
        }
      });
    });

    const quickCards = section.querySelectorAll("[data-quick-card]");
    quickCards.forEach((card) => {
      card.addEventListener("click", () => {
        quickCards.forEach((other) => {
          other.classList.remove("zaidi-client-care-hero__card--active");
        });
        card.classList.add("zaidi-client-care-hero__card--active");

        dispatchSectionEvent(section, "zaidi:heroQuickCardSelect", {
          action: card.getAttribute("data-quick-card") || ""
        });
      });
    });

    const heroImage = section.querySelector(".zaidi-client-care-hero__image");
    if (heroImage) {
      const imageBox = heroImage.closest(".zaidi-client-care-hero__image-box");
      const syncImageState = () => {
        if (!imageBox) return;
        const hasSrc = Boolean((heroImage.getAttribute("src") || "").trim());
        imageBox.setAttribute("data-has-src", hasSrc ? "true" : "false");
      };

      syncImageState();
      heroImage.addEventListener("load", syncImageState);
      heroImage.addEventListener("error", syncImageState);
    }
  }

  /* ------------------------------------------------------------------------
     2. Care Directory Section
     ------------------------------------------------------------------------ */
  function initDirectorySection() {
    const section = document.querySelector(SELECTORS.directory);
    if (!section) return;

    const links = section.querySelectorAll(".zaidi-care-directory__link");
    links.forEach((link) => {
      link.addEventListener("click", (event) => {
        const category = link.getAttribute("data-care-category") || "";
        const topic = link.getAttribute("data-care-topic") || link.textContent.trim();
        const href = link.getAttribute("href") || "";

        links.forEach((item) => {
          item.classList.remove("zaidi-care-directory__link--active");
          item.removeAttribute("aria-current");
        });

        link.classList.add("zaidi-care-directory__link--active");
        link.setAttribute("aria-current", "true");

        dispatchSectionEvent(section, "zaidi:careDirectorySelect", {
          category,
          topic,
          href
        });

        if (smoothScrollToHash(href, false)) {
          event.preventDefault();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     3. Warranty & Service Notes Modal
     ------------------------------------------------------------------------ */
  function initWarrantySection() {
    const section = document.querySelector(SELECTORS.warranty);
    if (!section) return;

    const openBtn = section.querySelector("[data-warranty-open-comparison]");
    const modal = section.querySelector("[data-warranty-modal]");
    if (!openBtn || !modal) return;

    const closeTriggers = modal.querySelectorAll("[data-warranty-close-comparison]");
    const closeBtn = modal.querySelector(".zaidi-warranty-service-notes__modal-close");
    let previousFocus = null;

    const openModal = () => {
      previousFocus = document.activeElement;
      modal.classList.add("is-open");
      modal.setAttribute("aria-hidden", "false");
      document.documentElement.style.overflow = "hidden";

      if (closeBtn && typeof closeBtn.focus === "function") {
        closeBtn.focus();
      }

      dispatchSectionEvent(section, "zaidi:warrantyComparisonOpen");
    };

    const closeModal = () => {
      modal.classList.remove("is-open");
      modal.setAttribute("aria-hidden", "true");
      document.documentElement.style.overflow = "";

      if (previousFocus && typeof previousFocus.focus === "function") {
        previousFocus.focus();
      }

      dispatchSectionEvent(section, "zaidi:warrantyComparisonClose");
    };

    openBtn.addEventListener("click", openModal);

    closeTriggers.forEach((trigger) => {
      trigger.addEventListener("click", (event) => {
        if (event.target === trigger || trigger.closest("[data-warranty-close-comparison]")) {
          closeModal();
        }
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.classList.contains("is-open")) {
        closeModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     4. Service Request Form Section
     ------------------------------------------------------------------------ */
  function initServiceRequestSection() {
    const section = document.querySelector(SELECTORS.serviceRequest);
    if (!section) return;

    const form = section.querySelector("[data-service-request-form]");
    const pieceButtons = section.querySelectorAll("[data-piece-option]");
    const serviceButtons = section.querySelectorAll("[data-service-option]");
    const deliveryButtons = section.querySelectorAll("[data-delivery-option]");
    const emailInput = section.querySelector("[data-service-email-input]");
    const emailError = section.querySelector("[data-service-email-error]");
    const confirmationBox = section.querySelector("[data-service-confirmation]");

    const getInitialValue = (buttons, attrName, fallback) => {
      const selected = Array.from(buttons).find((btn) => btn.classList.contains("is-selected"));
      return selected ? selected.getAttribute(attrName) || fallback : fallback;
    };

    const formState = {
      piece: getInitialValue(pieceButtons, "data-piece-option", "Pear halo ring"),
      service: getInitialValue(serviceButtons, "data-service-option", "Resizing"),
      delivery: getInitialValue(deliveryButtons, "data-delivery-option", "I'll bring it in"),
      email: ""
    };

    const bindSingleChoiceGroup = (buttons, attrName, onChange) => {
      buttons.forEach((button) => {
        button.addEventListener("click", () => {
          buttons.forEach((other) => {
            other.classList.remove("is-selected");
            other.setAttribute("aria-checked", "false");
          });

          button.classList.add("is-selected");
          button.setAttribute("aria-checked", "true");
          onChange(button.getAttribute(attrName) || "");
        });
      });
    };

    bindSingleChoiceGroup(pieceButtons, "data-piece-option", (value) => {
      formState.piece = value;
    });

    bindSingleChoiceGroup(serviceButtons, "data-service-option", (value) => {
      formState.service = value;
    });

    bindSingleChoiceGroup(deliveryButtons, "data-delivery-option", (value) => {
      formState.delivery = value;
    });

    const validateEmail = () => {
      if (!emailInput || !emailError) return true;

      const value = (emailInput.value || "").trim();

      if (!value) {
        emailInput.classList.add("is-invalid");
        emailError.textContent = "Please enter your email address so we can follow up.";
        return false;
      }

      if (!EMAIL_REGEX.test(value)) {
        emailInput.classList.add("is-invalid");
        emailError.textContent = "Please enter a valid email address.";
        return false;
      }

      emailInput.classList.remove("is-invalid");
      emailError.textContent = "";
      formState.email = value;
      return true;
    };

    if (emailInput) {
      emailInput.addEventListener("input", () => {
        if (emailInput.classList.contains("is-invalid")) {
          validateEmail();
        }
      });

      emailInput.addEventListener("blur", validateEmail);
    }

    if (form) {
      form.addEventListener("submit", (event) => {
        event.preventDefault();

        if (!validateEmail()) {
          if (emailInput && typeof emailInput.focus === "function") {
            emailInput.focus();
          }
          return;
        }

        const reference = "ZCC-" + Math.floor(100000 + Math.random() * 900000);

        if (confirmationBox) {
          confirmationBox.hidden = false;
          confirmationBox.innerHTML =
            "<strong>Request logged (" +
            escapeHtml(reference) +
            ").</strong> We have noted <strong>" +
            escapeHtml(formState.piece) +
            "</strong> for <strong>" +
            escapeHtml(formState.service) +
            "</strong> (" +
            escapeHtml(formState.delivery) +
            ") and will send updates to <strong>" +
            escapeHtml(formState.email) +
            "</strong>.";
        }

        dispatchSectionEvent(section, "zaidi:serviceRequestSubmit", {
          reference,
          piece: formState.piece,
          service: formState.service,
          delivery: formState.delivery,
          email: formState.email
        });
      });
    }
  }

  /* ------------------------------------------------------------------------
     Page Bootstrap
     ------------------------------------------------------------------------ */
  function initClientCarePage() {
    initHeroSection();
    initDirectorySection();
    initWarrantySection();
    initServiceRequestSection();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initClientCarePage);
  } else {
    initClientCarePage();
  }
})();