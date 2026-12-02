/**
 * ZAIDI JEWELERS — BESPOKE CONCIERGE FILTER & AUTO-SCROLL ENGINE
 */
document.addEventListener("DOMContentLoaded", () => {
  const productsDB = window.ZAIDI_PRODUCTS_DB || [];

  // Active Filter State (Defaults match initial selected UI)
  const state = {
    budget: "1000-2500",
    budgetLabel: "Middle band ($1,200 – $3,500)",
    timeline: "this-week",
    timelineLabel: "This Week (Ready to Ship)",
    specificDate: "",
    shuffleOffset: 0
  };

  // DOM Elements
  const comfortCards = document.querySelectorAll(".comfort-card");
  const deliveryCards = document.querySelectorAll(".delivery-card");
  const specificDateDrawer = document.getElementById("specificDateDrawer");
  const occasionDateInput = document.getElementById("occasionDateInput");
  const specificDateSubtext = document.getElementById("specificDateSubtext");
  const selectionSummary = document.getElementById("conciergeSelectionSummary");

  const continueBtn = document.getElementById("continueResultsBtn");
  const resultsSection = document.getElementById("curated-results-section");
  const productsGrid = document.getElementById("filteredProductsGrid");
  const resultsCountBadge = document.getElementById("resultsCountBadge");
  const resultsRationaleText = document.getElementById("resultsRationaleText");
  const resetFiltersBtn = document.getElementById("resetFiltersBtn");
  const shuffleResultsBtn = document.getElementById("shuffleResultsBtn");
  const askJewelerBtn = document.getElementById("askJewelerBtn");

  // Modal & Cart Elements
  const styleProfileModal = document.getElementById("styleProfileModal");
  const openProfileSyncBtn = document.getElementById("openProfileSyncBtn");
  const closeProfileModalBtn = document.getElementById("closeProfileModalBtn");
  const syncProfileSubmitBtn = document.getElementById("syncProfileSubmitBtn");
  const styleProfileInput = document.getElementById("styleProfileInput");

  const cartDrawer = document.getElementById("shopify-cart-drawer");
  const cartScrim = document.getElementById("cartScrim");
  const closeCartBtn = document.getElementById("closeCartBtn");
  const drawerItemsContainer = document.getElementById("drawer-items");
  const drawerSubtotalEl = document.getElementById("drawer-subtotal");
  const cartDrawerCountEl = document.getElementById("cartDrawerCount");

  const bagItems = [];

  // Set min date on date picker to today
  if (occasionDateInput) {
    const today = new Date().toISOString().split("T")[0];
    occasionDateInput.min = today;
  }

  // Update live selection readout above Continue button
  function updateSelectionSummary() {
    if (!selectionSummary) return;
    const timelineDisplay =
      state.timeline === "specific-date" && state.specificDate
        ? `Arriving by ${state.specificDate}`
        : state.timelineLabel;

    selectionSummary.innerHTML = `Selected: <strong>${state.budgetLabel}</strong> · <strong>${timelineDisplay}</strong>`;
  }

  // 1. Comfort Zone Selection
  comfortCards.forEach((card) => {
    card.addEventListener("click", () => {
      comfortCards.forEach((c) => {
        c.classList.remove("is-selected");
        c.setAttribute("aria-checked", "false");
      });

      card.classList.add("is-selected");
      card.setAttribute("aria-checked", "true");

      state.budget = card.dataset.budget;
      state.budgetLabel = card.dataset.label;
      state.shuffleOffset = 0;

      updateSelectionSummary();
    });
  });

  // 2. Delivery Timeline Selection
  deliveryCards.forEach((card) => {
    card.addEventListener("click", () => {
      deliveryCards.forEach((c) => {
        c.classList.remove("is-selected");
        c.setAttribute("aria-checked", "false");
      });

      card.classList.add("is-selected");
      card.setAttribute("aria-checked", "true");

      state.timeline = card.dataset.timeline;
      state.timelineLabel = card.dataset.label;
      state.shuffleOffset = 0;

      // Toggle Specific Date Drawer
      if (state.timeline === "specific-date") {
        specificDateDrawer.hidden = false;
        occasionDateInput?.focus();
      } else {
        specificDateDrawer.hidden = true;
      }

      updateSelectionSummary();
    });
  });

  // Handle Specific Date Input
  occasionDateInput?.addEventListener("change", (e) => {
    state.specificDate = e.target.value;
    if (state.specificDate && specificDateSubtext) {
      specificDateSubtext.textContent = `Target: ${state.specificDate}`;
    }
    updateSelectionSummary();
  });

  // 3. Filter & Render Products
  function getFilteredProducts() {
    return productsDB.filter((product) => {
      const matchesBudget =
        state.budget === "all" || product.budgetTier === state.budget;

      const matchesTimeline =
        product.timelines.includes(state.timeline);

      return matchesBudget && matchesTimeline;
    });
  }

  function renderProducts(shouldScroll = false) {
    let matches = getFilteredProducts();

    // Rotate order if user clicks "Show Me Different Ones"
    if (matches.length > 1 && state.shuffleOffset > 0) {
      const shift = state.shuffleOffset % matches.length;
      matches = [...matches.slice(shift), ...matches.slice(0, shift)];
    }

    // Update Header Rationale & Count Pill
    const count = matches.length;
    resultsCountBadge.textContent = `${count} Curated ${count === 1 ? "Recommendation" : "Recommendations"}`;

    const timelinePhrase =
      state.timeline === "specific-date" && state.specificDate
        ? `guaranteed arrival before ${state.specificDate}`
        : state.timelineLabel.toLowerCase();

    resultsRationaleText.textContent = `Tailored to your preference for ${state.budgetLabel} creations with ${timelinePhrase}.`;

    if (resetFiltersBtn) {
      resetFiltersBtn.hidden = state.budget === "all";
    }

    // Empty Fallback State
    if (matches.length === 0) {
      productsGrid.innerHTML = `
        <div style="grid-column: 1 / -1; background: #ffffff; padding: 36px; border: 1px solid #D3CCBB; text-align: center;">
          <h3 style="font-family: 'Bodoni Moda', serif; font-size: 24px; margin: 0 0 8px;">No exact vault pieces match this combination</h3>
          <p style="font-size: 14px; color: #414847; margin: 0 0 18px;">Select "Undisclosed" or "Within a Month" to view custom bench commissions.</p>
          <button type="button" class="btn-dark-solid" id="inlineResetBtn">View Full Curated Spectrum</button>
        </div>
      `;
      document.getElementById("inlineResetBtn")?.addEventListener("click", resetAllFilters);
    } else {
      productsGrid.innerHTML = matches
        .map(
          (item, index) => `
          <article class="product-card" style="animation-delay: ${index * 60}ms">
            <div>
              <div class="product-img-box">
                <span class="product-ship-tag">${item.shippingLabel}</span>
                <img src="${item.image}" alt="${item.title}" loading="lazy" />
              </div>
              <span class="product-designer">${item.designer}</span>
              <h3 class="product-title">${item.title}</h3>
              <p class="product-price">${item.priceFormatted}</p>
              <p class="product-spec">${item.spec}</p>
              <p class="product-curator-note">${item.curatorNote}</p>
            </div>
            <div class="product-card-footer">
              <div class="swatch-group">
                ${item.swatches
                  .map(
                    (s) =>
                      `<span class="swatch-dot" style="background: ${s.gradient};" title="${s.name}"></span>`
                  )
                  .join("")}
              </div>
              <button type="button" class="btn-quick-add" data-product-id="${item.id}">
                Add to Bag
              </button>
            </div>
          </article>
        `
        )
        .join("");
    }

    // Bind Quick Add buttons
    productsGrid.querySelectorAll(".btn-quick-add").forEach((btn) => {
      btn.addEventListener("click", () => {
        const prod = productsDB.find((p) => p.id === btn.dataset.productId);
        if (prod) addItemToBag(prod);
      });
    });

    // Smooth Auto-Scroll to Results Section on "Continue to Results" click
    if (shouldScroll && resultsSection) {
      resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function resetAllFilters() {
    comfortCards.forEach((c) => {
      const isAll = c.dataset.budget === "all";
      c.classList.toggle("is-selected", isAll);
      c.setAttribute("aria-checked", String(isAll));
    });
    state.budget = "all";
    state.budgetLabel = "Undisclosed · Curated Spectrum";
    updateSelectionSummary();
    renderProducts(false);
  }

  // 4. "Continue to Results" Button -> Filter & Auto-Scroll
  continueBtn?.addEventListener("click", () => {
    renderProducts(true);
  });

  resetFiltersBtn?.addEventListener("click", resetAllFilters);

  shuffleResultsBtn?.addEventListener("click", () => {
    state.shuffleOffset += 1;
    renderProducts(false);
  });

  askJewelerBtn?.addEventListener("click", () => {
    alert(
      `Zaidi Atelier Concierge connected.\nYour active brief (${state.budgetLabel} · ${state.timelineLabel}) has been shared with a senior gemologist.`
    );
  });

  // 5. Style Profile Sync Modal
  openProfileSyncBtn?.addEventListener("click", () => styleProfileModal?.showModal());
  closeProfileModalBtn?.addEventListener("click", () => styleProfileModal?.close());

  syncProfileSubmitBtn?.addEventListener("click", () => {
    const code = styleProfileInput?.value.trim() || "ZD-88219";
    styleProfileModal?.close();

    // Sync filter to recipient profile preferences
    comfortCards.forEach((c) => {
      const match = c.dataset.budget === "1000-2500";
      c.classList.toggle("is-selected", match);
      c.setAttribute("aria-checked", String(match));
    });
    state.budget = "1000-2500";
    state.budgetLabel = `Style Profile (${code}) · 18K Yellow Gold`;
    updateSelectionSummary();
    renderProducts(true);
  });

  // 6. Atelier Bag Drawer
  function openCartDrawer() {
    cartDrawer?.classList.add("is-open");
    cartDrawer?.setAttribute("aria-hidden", "false");
  }

  function closeCartDrawer() {
    cartDrawer?.classList.remove("is-open");
    cartDrawer?.setAttribute("aria-hidden", "true");
  }

  function addItemToBag(product) {
    bagItems.push(product);
    renderBagItems();
    openCartDrawer();
  }

  function renderBagItems() {
    if (!drawerItemsContainer) return;
    const total = bagItems.reduce((sum, item) => sum + item.price, 0);

    cartDrawerCountEl.textContent = `Your Atelier Bag (${bagItems.length})`;
    drawerSubtotalEl.textContent = `$${total.toLocaleString("en-US", {
      minimumFractionDigits: 2
    })}`;

    drawerItemsContainer.innerHTML = bagItems
      .map(
        (item) => `
        <div class="cart-item-row">
          <img src="${item.image}" alt="${item.title}" />
          <div class="cart-item-info">
            <span class="eyebrow-dark-gold" style="font-size: 9px;">${item.designer}</span>
            <h4>${item.title}</h4>
            <p>${item.priceFormatted}</p>
          </div>
        </div>
      `
      )
      .join("");
  }

  cartScrim?.addEventListener("click", closeCartDrawer);
  closeCartBtn?.addEventListener("click", closeCartDrawer);

  // Initial Render on Page Load
  updateSelectionSummary();
  renderProducts(false);
});