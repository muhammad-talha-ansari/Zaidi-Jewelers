/**
 * ZAIDI JEWELERS — CUSTOM & BESPOKE MULTI-STEP UPLOAD & FORM CONTROLLER
 * Handles:
 * 1. Single JPG/PNG file upload validation & preview per uploader slot
 * 2. Required validation for both images + design instructions box
 * 3. Smooth in-place transition from Step 1 to Client Details Form on NEXT
 * 4. Synchronized progress bar updates across all stages
 */
document.addEventListener("DOMContentLoaded", () => {
  const ALLOWED_TYPES = ["image/jpeg", "image/png"];
  const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10MB

  // State store for the two single-image slots
  const uploadedFiles = {
    1: null,
    2: null
  };

  // Stepper & Views
  const showcaseSection = document.getElementById("idea-showcase-section");
  const progressFill = document.getElementById("stepperProgressFill");
  const stepNode1 = document.getElementById("stepNode1");
  const stepNode2 = document.getElementById("stepNode2");

  const stepOneView = document.getElementById("customStepOneView");
  const stepTwoView = document.getElementById("customStepTwoView");
  const stepSuccessView = document.getElementById("customStepSuccessView");

  // Step 1 Inputs
  const instructionsInput = document.getElementById("designInstructionsInput");
  const instructionsBoxWrap = document.getElementById("instructionsBoxWrap");
  const charCountLabel = document.getElementById("charCountLabel");
  const errorInstructions = document.getElementById("errorInstructions");
  const nextToDetailsBtn = document.getElementById("nextToDetailsBtn");

  // Step 2 Elements
  const backToStepOneBtn = document.getElementById("backToStepOneBtn");
  const briefSummaryStrip = document.getElementById("briefSummaryStrip");
  const bespokeContactForm = document.getElementById("bespokeContactForm");
  const successClientSummary = document.getElementById("successClientSummary");
  const startAnotherBriefBtn = document.getElementById("startAnotherBriefBtn");

  /* --------------------------------------------------------------------------
     PROGRESS BAR CONTROLLER
     -------------------------------------------------------------------------- */
  function setProgressStage(stage) {
    if (stage === 1) {
      progressFill.style.width = "28%";
      stepNode1.classList.add("is-active");
      stepNode1.classList.remove("is-complete");
      stepNode2.classList.remove("is-active", "is-complete");
    } else if (stage === 2) {
      progressFill.style.width = "76%";
      stepNode1.classList.remove("is-active");
      stepNode1.classList.add("is-complete");
      stepNode2.classList.add("is-active");
      stepNode2.classList.remove("is-complete");
    } else if (stage === 3) {
      progressFill.style.width = "100%";
      stepNode1.classList.remove("is-active");
      stepNode1.classList.add("is-complete");
      stepNode2.classList.remove("is-active");
      stepNode2.classList.add("is-complete");
    }
  }

  /* --------------------------------------------------------------------------
     SINGLE-IMAGE UPLOAD HANDLER (JPG / PNG ONLY)
     -------------------------------------------------------------------------- */
  function handleFileSelection(slot, fileList) {
    const errorEl = document.getElementById(`errorSlot${slot}`);
    const dropzone = document.getElementById(`dropzone${slot}`);
    const emptyState = document.getElementById(`emptyState${slot}`);
    const previewState = document.getElementById(`previewState${slot}`);
    const previewImg = document.getElementById(`previewImg${slot}`);
    const previewName = document.getElementById(`previewName${slot}`);
    const inputEl = document.getElementById(`fileInput${slot}`);

    errorEl.textContent = "";
    dropzone.classList.remove("has-error");

    if (!fileList || fileList.length === 0) return;

    // Enforce single image per uploader
    if (fileList.length > 1) {
      errorEl.textContent = "Please upload only one image in this slot.";
      dropzone.classList.add("has-error");
      inputEl.value = "";
      return;
    }

    const file = fileList[0];

    // Enforce strictly JPG or PNG format
    const isValidMime = ALLOWED_TYPES.includes(file.type);
    const isValidExt = /\.(jpe?g|png)$/i.test(file.name);

    if (!isValidMime && !isValidExt) {
      errorEl.textContent = "Invalid format. Only JPG or PNG images are accepted.";
      dropzone.classList.add("has-error");
      inputEl.value = "";
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      errorEl.textContent = "Image exceeds 10MB limit. Please choose a smaller JPG or PNG.";
      dropzone.classList.add("has-error");
      inputEl.value = "";
      return;
    }

    // Read & Render Single Preview
    const reader = new FileReader();
    reader.onload = (e) => {
      uploadedFiles[slot] = {
        file,
        dataUrl: e.target.result,
        name: file.name
      };
      previewImg.src = e.target.result;
      previewName.textContent = file.name;
      emptyState.hidden = true;
      previewState.hidden = false;
    };
    reader.readAsDataURL(file);
  }

  function clearSlotImage(slot) {
    const inputEl = document.getElementById(`fileInput${slot}`);
    const emptyState = document.getElementById(`emptyState${slot}`);
    const previewState = document.getElementById(`previewState${slot}`);
    const previewImg = document.getElementById(`previewImg${slot}`);

    uploadedFiles[slot] = null;
    inputEl.value = "";
    previewImg.src = "";
    previewState.hidden = true;
    emptyState.hidden = false;
  }

  // Wire up both upload slots (click, file change, drag & drop, remove)
  [1, 2].forEach((slot) => {
    const dropzone = document.getElementById(`dropzone${slot}`);
    const fileInput = document.getElementById(`fileInput${slot}`);

    fileInput.addEventListener("change", (e) => {
      handleFileSelection(slot, e.target.files);
    });

    dropzone.addEventListener("click", (e) => {
      if (e.target.closest("[data-remove]")) return;
      fileInput.click();
    });

    dropzone.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        fileInput.click();
      }
    });

    dropzone.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("is-dragover");
    });

    dropzone.addEventListener("dragleave", () => {
      dropzone.classList.remove("is-dragover");
    });

    dropzone.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("is-dragover");
      handleFileSelection(slot, e.dataTransfer.files);
    });
  });

  // Remove image buttons
  document.querySelectorAll("[data-remove]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const slot = Number(btn.dataset.remove);
      clearSlotImage(slot);
    });
  });

  // Live character counter on instructions box
  instructionsInput.addEventListener("input", () => {
    const len = instructionsInput.value.trim().length;
    charCountLabel.textContent = `${len} character${len === 1 ? "" : "s"}`;
    if (len > 0) {
      instructionsBoxWrap.classList.remove("has-error");
      errorInstructions.textContent = "";
    }
  });

  /* --------------------------------------------------------------------------
     STEP 1 VALIDATION & TRANSITION TO STEP 2 FORM
     -------------------------------------------------------------------------- */
  function validateStepOne() {
    let isValid = true;

    // 1. Validate Slot 1 Image Required
    if (!uploadedFiles[1]) {
      document.getElementById("dropzone1").classList.add("has-error");
      document.getElementById("errorSlot1").textContent =
        "Primary inspiration image (JPG or PNG) is required.";
      isValid = false;
    }

    // 2. Validate Slot 2 Image Required
    if (!uploadedFiles[2]) {
      document.getElementById("dropzone2").classList.add("has-error");
      document.getElementById("errorSlot2").textContent =
        "Secondary angle or reference image (JPG or PNG) is required.";
      isValid = false;
    }

    // 3. Validate Instructions Box Required
    const notes = instructionsInput.value.trim();
    if (!notes) {
      instructionsBoxWrap.classList.add("has-error");
      errorInstructions.textContent =
        "Please enter your design instructions before proceeding.";
      isValid = false;
    }

    return isValid;
  }

  nextToDetailsBtn.addEventListener("click", () => {
    if (!validateStepOne()) return;

    // Populate visual summary strip inside Step 2 form
    briefSummaryStrip.innerHTML = `
      <img src="${uploadedFiles[1].dataUrl}" alt="Reference 1" />
      <img src="${uploadedFiles[2].dataUrl}" alt="Reference 2" />
      <div>
        <strong style="color: #ffffff; display: block;">2 Reference Images Attached</strong>
        <span>${uploadedFiles[1].name} &amp; ${uploadedFiles[2].name}</span>
      </div>
    `;

    // Swap Step 1 -> Step 2 in place & advance progress bar
    stepOneView.hidden = true;
    stepTwoView.hidden = false;
    setProgressStage(2);

    showcaseSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  // Back button to edit Step 1
  backToStepOneBtn.addEventListener("click", () => {
    stepTwoView.hidden = true;
    stepOneView.hidden = false;
    setProgressStage(1);
  });

  /* --------------------------------------------------------------------------
     STEP 2 CLIENT DETAILS FORM VALIDATION & SUBMISSION
     -------------------------------------------------------------------------- */
  bespokeContactForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const fullName = document.getElementById("clientFullName");
    const email = document.getElementById("clientEmail");
    const phone = document.getElementById("clientPhone");
    const message = document.getElementById("clientMessage");

    const errFullName = document.getElementById("errFullName");
    const errEmail = document.getElementById("errEmail");
    const errPhone = document.getElementById("errPhone");
    const errMessage = document.getElementById("errMessage");

    // Reset previous errors
    [fullName, email, phone, message].forEach((el) => el.classList.remove("has-error"));
    [errFullName, errEmail, errPhone, errMessage].forEach((el) => (el.textContent = ""));

    let valid = true;

    if (!fullName.value.trim()) {
      fullName.classList.add("has-error");
      errFullName.textContent = "Full name is required.";
      valid = false;
    }

    const emailVal = email.value.trim();
    if (!emailVal || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      email.classList.add("has-error");
      errEmail.textContent = "Please enter a valid email address.";
      valid = false;
    }

    if (!phone.value.trim() || phone.value.trim().length < 7) {
      phone.classList.add("has-error");
      errPhone.textContent = "Please enter a valid phone number.";
      valid = false;
    }

    if (!message.value.trim()) {
      message.classList.add("has-error");
      errMessage.textContent = "Please include a message for our jewelers.";
      valid = false;
    }

    if (!valid) return;

    // Complete progress bar to 100% and show confirmation in place
    setProgressStage(3);
    stepTwoView.hidden = true;
    stepSuccessView.hidden = false;

    successClientSummary.textContent = `Thank you, ${fullName.value.trim()}. Both reference images (${uploadedFiles[1].name}, ${uploadedFiles[2].name}) and your design brief have been registered. Our master jeweler will contact you at ${emailVal} or ${phone.value.trim()} within 24 hours.`;
  });

  // Reset entire workflow to start a fresh brief
  startAnotherBriefBtn.addEventListener("click", () => {
    clearSlotImage(1);
    clearSlotImage(2);
    instructionsInput.value = "";
    charCountLabel.textContent = "0 characters";
    bespokeContactForm.reset();

    stepSuccessView.hidden = true;
    stepTwoView.hidden = true;
    stepOneView.hidden = false;
    setProgressStage(1);
  });


  /* --------------------------------------------------------------------------
     PRODUCT PAGE CUSTOMIZATION PAYLOAD HANDLER (sessionStorage -> Slot 1 & Notes)
     -------------------------------------------------------------------------- */
  function hydrateFromProductCustomize() {
    let rawData = null;
    try {
      rawData = sessionStorage.getItem("zaidiCustomizeDesignData");
    } catch (err) {
      return;
    }
    if (!rawData) return;

    let payload = null;
    try {
      payload = JSON.parse(rawData);
    } catch (err) {
      return;
    }

    if (!payload || payload.source !== "product-page") return;

    const v = payload.variations || {};
    const lines = [
      `Base Design: ${payload.title || "Selected Piece"}${payload.price ? ` (${payload.price})` : ""}`,
      `Metal: ${v.metal || "-"}`,
      `Diamond Type: ${v.diamondType || "-"}`,
      `Lab-Grown Type: ${v.labGrownType || "-"}`,
      `Center Stone: ${v.centerStone || "-"}`,
      `Ring Size: ${v.ringSize || "-"}`
    ];
    const formattedBrief = lines.join("\n");

    if (instructionsInput) {
      instructionsInput.value = formattedBrief;
      instructionsInput.dispatchEvent(new Event("input", { bubbles: true }));
    }

    if (payload.imageUrl) {
      const cleanUrl = payload.imageUrl.trim();
      const previewImg1 = document.getElementById("previewImg1");
      const previewName1 = document.getElementById("previewName1");
      const emptyState1 = document.getElementById("emptyState1");
      const previewState1 = document.getElementById("previewState1");
      const dropzone1 = document.getElementById("dropzone1");
      const errorSlot1 = document.getElementById("errorSlot1");

      const fileNameFromUrl = (() => {
        try {
          const parsed = new URL(cleanUrl, window.location.origin);
          const lastSeg = parsed.pathname.split("/").pop();
          return lastSeg ? decodeURIComponent(lastSeg) : "product-reference.jpg";
        } catch (e) {
          return "product-reference.jpg";
        }
      })();

      uploadedFiles[1] = {
        file: null,
        dataUrl: cleanUrl,
        name: fileNameFromUrl,
        isExternalUrl: true
      };

      if (previewImg1) previewImg1.src = cleanUrl;
      if (previewName1) previewName1.textContent = fileNameFromUrl;
      if (emptyState1) emptyState1.hidden = true;
      if (previewState1) previewState1.hidden = false;
      if (dropzone1) dropzone1.classList.remove("has-error");
      if (errorSlot1) errorSlot1.textContent = "";

      fetch(cleanUrl, { mode: "cors" })
        .then((res) => (res.ok ? res.blob() : Promise.reject(new Error("CORS/Fetch blocked"))))
        .then((blob) => {
          const ext = blob.type.includes("png") ? "png" : "jpg";
          const safeName = fileNameFromUrl.match(/\.(jpe?g|png)$/i)
            ? fileNameFromUrl
            : `product-reference.${ext}`;
          const fileObj = new File([blob], safeName, {
            type: blob.type || (ext === "png" ? "image/png" : "image/jpeg")
          });

          uploadedFiles[1] = {
            file: fileObj,
            dataUrl: cleanUrl,
            name: safeName,
            isExternalUrl: false
          };

          const reader = new FileReader();
          reader.onload = (ev) => {
            if (uploadedFiles[1] && uploadedFiles[1].name === safeName) {
              uploadedFiles[1].dataUrl = ev.target.result;
              if (previewImg1) previewImg1.src = ev.target.result;
            }
          };
          reader.readAsDataURL(blob);
        })
        .catch(() => {
          // Keep direct image URL preview & dataUrl fallback if CORS restricts blob fetch
        });
    }

    try {
      sessionStorage.removeItem("zaidiCustomizeDesignData");
    } catch (err) {}

    if (showcaseSection) {
      showcaseSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  hydrateFromProductCustomize();

  // Initialize progress bar at Step 1
  setProgressStage(1);
});
