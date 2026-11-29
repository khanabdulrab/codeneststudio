(() => {
      "use strict";

      /**
       * Author: Abdul Khan
       * Date: 2026-11-29
       * Purpose: Use the one shared business contact configuration instead of values hardcoded in this file.
       * Description: Contact links and text are filled by assets/js/contact.js from config/site.js; this file only asks it which channels are available.
       * Reference: CodeNest website fixes
       */
      const contact = window.CodeNestContact || { ready: { whatsapp: false, email: false, phone: false }, whatsappUrl: () => "#", mailtoUrl: () => "#" };

      const $ = (selector, root = document) => root.querySelector(selector);
      const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
      const supportsObserver = "IntersectionObserver" in window;

      /**
       * Author: CodeNest Software Studio
       * Date: 2026-11-27
       * Purpose: Make navigation easy on every screen size and show visitors where they are on the page.
       * Description: Header shadow on scroll, mobile menu (closes on link, Escape, outside tap or resize to desktop) and active-section highlight.
       * Reference: Website redesign
       */
      const header = $("#siteHeader");
      const menuToggle = $("#menuToggle");
      const siteNav = $("#siteNav");
      const mobileNavQuery = window.matchMedia("(max-width: 960px)");

      const updateHeader = () => header.classList.toggle("is-scrolled", window.scrollY > 8);
      window.addEventListener("scroll", updateHeader, { passive: true });
      updateHeader();

      function setMenuOpen(isOpen) {
        siteNav.classList.toggle("open", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
      }
      const isMenuOpen = () => menuToggle.getAttribute("aria-expanded") === "true";

      menuToggle.addEventListener("click", () => setMenuOpen(!isMenuOpen()));
      siteNav.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setMenuOpen(false)));
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && isMenuOpen()) { setMenuOpen(false); menuToggle.focus(); }
      });
      document.addEventListener("pointerdown", (event) => {
        if (isMenuOpen() && !header.contains(event.target)) setMenuOpen(false);
      });
      mobileNavQuery.addEventListener("change", (event) => { if (!event.matches) setMenuOpen(false); });

      const navLinks = $$(".nav-links a");
      const navIds = new Set(navLinks.map((link) => link.getAttribute("href").slice(1)));
      const setActiveLink = (id) => navLinks.forEach((link) => {
        if (link.getAttribute("href") === `#${id}`) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
      if (supportsObserver) {
        const sectionSpy = new IntersectionObserver((entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) setActiveLink(navIds.has(entry.target.id) ? entry.target.id : null);
          });
        }, { rootMargin: "-45% 0px -50% 0px" });
        $$("main > section").forEach((section) => sectionSpy.observe(section));
      }

      const reveals = $$(".reveal");
      if (supportsObserver) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          });
        }, { rootMargin: "0px 0px -8% 0px" });
        reveals.forEach((element) => revealObserver.observe(element));
      } else {
        reveals.forEach((element) => element.classList.add("is-visible"));
      }

      /**
       * Author: CodeNest Software Studio
       * Date: 2026-11-27
       * Purpose: Save visitors a step when they ask for a quote from a service card or demo concept.
       * Description: Selects the matching Project Type in the enquiry form and shows a short confirmation note.
       * Reference: Website redesign
       */
      const projectTypeSelect = $("#projectType");
      const prefillNote = $("#prefillNote");
      const prefillText = $("#prefillText");

      function prefillProjectType(value) {
        const option = Array.from(projectTypeSelect.options).find((item) => item.value === value);
        if (!option || !option.value) return;
        projectTypeSelect.value = option.value;
        projectTypeSelect.dispatchEvent(new Event("change", { bubbles: true }));
        prefillText.textContent = option.value;
        prefillNote.hidden = false;
      }
      $$("[data-project-type]").forEach((trigger) => trigger.addEventListener("click", () => prefillProjectType(trigger.dataset.projectType)));
      projectTypeSelect.addEventListener("change", () => { prefillNote.hidden = true; });

      const filterButtons = $$(".filter-btn");
      const projectCards = $$(".project-card");
      const portfolioGrid = $("#portfolioGrid");
      const filterStatus = $("#filterStatus");
      filterButtons.forEach((button) => {
        button.addEventListener("click", () => {
          const selectedFilter = button.dataset.filter;
          let visibleCount = 0;
          filterButtons.forEach((item) => item.setAttribute("aria-pressed", String(item === button)));
          projectCards.forEach((card) => {
            card.hidden = selectedFilter !== "all" && card.dataset.category !== selectedFilter;
            if (!card.hidden) visibleCount += 1;
          });
          portfolioGrid.scrollLeft = 0;
          filterStatus.textContent = `Showing ${visibleCount} concept${visibleCount === 1 ? "" : "s"}.`;
        });
      });

      $$(".faq-question").forEach((button) => {
        button.addEventListener("click", () => {
          const isOpen = button.getAttribute("aria-expanded") === "true";
          button.setAttribute("aria-expanded", String(!isOpen));
          button.closest(".faq-item").classList.toggle("open", !isOpen);
        });
      });

      const demoDialog = $("#demoDialog");
      const dialogTitle = $("#dialogTitle");
      const dialogDescription = $("#dialogDescription");
      const demoDetails = {
        corporate: { title: "Business Corporate Website", projectType: "Business Website", description: "A sample direction for a company website with a clear value proposition, service overview and enquiry path. This is a visual concept, not a completed client project." },
        store: { title: "E-commerce Store", projectType: "E-commerce Website", description: "A sample storefront concept for product discovery, category browsing and a straightforward shopping journey. This is a visual concept, not a completed client project." },
        estate: { title: "Real Estate Website", projectType: "Business Website", description: "A sample property experience with listing previews and an enquiry-focused layout. This is a visual concept, not a completed client project." },
        crm: { title: "CRM Dashboard", projectType: "CRM / ERP Solution", description: "A sample dashboard layout for organizing contact records, opportunities and follow-up activity. This is a visual concept, not a completed client project." },
        inventory: { title: "Inventory Management System", projectType: "Custom Web Application", description: "A sample operations interface for reviewing stock levels and product movement. This is a visual concept, not a completed client project." },
        booking: { title: "Appointment Booking Application", projectType: "Custom Web Application", description: "A sample booking flow for choosing a service, an available time and customer details. This is a visual concept, not a completed client project." }
      };
      let activeDemo = null;

      $$(".demo-open").forEach((button) => {
        button.addEventListener("click", () => {
          const demo = demoDetails[button.dataset.demo];
          if (!demo) return;
          activeDemo = demo;
          dialogTitle.textContent = demo.title;
          dialogDescription.textContent = demo.description;
          demoDialog.showModal();
        });
      });
      $("#dialogClose").addEventListener("click", () => demoDialog.close());
      demoDialog.addEventListener("click", (event) => { if (event.target === demoDialog) demoDialog.close(); });
      $("#dialogCta").addEventListener("click", () => {
        if (activeDemo) prefillProjectType(activeDemo.projectType);
        demoDialog.close();
      });

      $("#country").addEventListener("change", (event) => {
        const countryCodes = { India: "+91", "United States": "+1", "United Kingdom": "+44", Canada: "+1", Australia: "+61", "United Arab Emirates": "+971", Singapore: "+65" };
        const codeSelect = $("#countryCode");
        const matchingOption = Array.from(codeSelect.options).find((option) => option.value === countryCodes[event.target.value]);
        if (matchingOption) codeSelect.value = matchingOption.value;
      });

      /**
       * Author: Abdul Khan
       * Date: 2026-11-29
       * Purpose: Help a visitor prepare a complete enquiry without implying that a backend received it.
       * Description: Validates each field with an inline message, builds a readable message and hands it to WhatsApp (or to the visitor's email app when only email is configured). Nothing is sent to a server or to analytics; the visitor reviews and sends the message themselves. Disabled with an explanation when no contact channel is configured.
       * Reference: CodeNest website fixes
       */
      const enquiryForm = $("#enquiryForm");
      const formStatus = $("#formStatus");
      const formSubmit = $("#formSubmit");
      const formSubmitLabel = $("#formSubmitLabel");
      const emailPattern = /^[^\s@]+@[^\s@]+\.[A-Za-z]{2,}$/;
      const MAX_ENCODED_MESSAGE = 3500;
      const channel = contact.ready.whatsapp ? "whatsapp" : (contact.ready.email ? "email" : "none");

      const fieldRules = {
        fullName: (value) => value.trim().length >= 2 || "Please enter your full name (at least 2 characters).",
        email: (value) => emailPattern.test(value.trim()) || "Please enter a valid email address, for example name@company.com.",
        country: (value) => value !== "" || "Please select your country.",
        phone: (value) => {
          const digitCount = value.replace(/\D/g, "").length;
          const code = enquiryForm.elements.countryCode.value;
          if (!/^[\d\s()+\-.]+$/.test(value.trim())) return "Use digits, spaces and + - ( ) only.";
          if (code === "+other" && !value.trim().startsWith("+")) return "Start the number with your country code, for example +49.";
          return (digitCount >= 6 && digitCount <= 15) || "Enter a phone number with 6 to 15 digits.";
        },
        projectType: (value) => value !== "" || "Please choose a project type.",
        budget: (value) => value !== "" || "Please choose a budget range, or 'Not sure yet'.",
        timeline: (value) => value !== "" || "Please choose a timeline.",
        description: (value) => value.trim().length >= 10 || "Please describe your project in at least 10 characters."
      };
      let submitAttempted = false;

      function setStatus(message, isError) {
        formStatus.textContent = message;
        formStatus.classList.toggle("is-error", Boolean(isError));
      }

      if (channel === "email") formSubmitLabel.textContent = "Continue by email";
      if (channel === "none") {
        formSubmit.disabled = true;
        setStatus("Enquiry contact channels are not set up yet, so this form cannot send a message. Please check back soon.", true);
      }

      function validateField(name) {
        const field = enquiryForm.elements[name];
        const result = fieldRules[name](field.value, field);
        const message = result === true ? "" : result;
        $(`#${name}-error`).textContent = message;
        if (message) field.setAttribute("aria-invalid", "true");
        else field.removeAttribute("aria-invalid");
        return message === "";
      }

      Object.keys(fieldRules).forEach((name) => {
        const field = enquiryForm.elements[name];
        const liveEvent = field.tagName === "SELECT" ? "change" : "input";
        field.addEventListener(liveEvent, () => { if (submitAttempted || field.hasAttribute("aria-invalid")) validateField(name); });
        field.addEventListener("blur", () => { if (submitAttempted) validateField(name); });
      });
      enquiryForm.elements.countryCode.addEventListener("change", () => { if (submitAttempted) validateField("phone"); });

      function buildMessage(formData) {
        const code = formData.get("countryCode");
        const phone = String(formData.get("phone")).trim();
        return [
          "Hello CodeNest Software Studio, I'd like to discuss a project.",
          "",
          `Name: ${String(formData.get("fullName")).trim()}`,
          `Email: ${String(formData.get("email")).trim()}`,
          `Country: ${formData.get("country")}`,
          `Phone: ${code === "+other" ? phone : `${code} ${phone}`}`,
          `Project type: ${formData.get("projectType")}`,
          `Indicative budget: ${formData.get("budget")}`,
          `Expected timeline: ${formData.get("timeline")}`,
          `Project description: ${String(formData.get("description")).trim()}`
        ].join("\n");
      }

      function announceHandoff() {
        document.dispatchEvent(new CustomEvent("codenest:enquiry-handoff")); // No payload: analytics must never see form data.
      }

      enquiryForm.addEventListener("submit", (event) => {
        event.preventDefault();
        submitAttempted = true;
        const invalidFields = Object.keys(fieldRules).filter((name) => !validateField(name));
        if (invalidFields.length) {
          setStatus(`Please check ${invalidFields.length} highlighted field${invalidFields.length === 1 ? "" : "s"}.`, true);
          enquiryForm.elements[invalidFields[0]].focus();
          return;
        }
        if (channel === "none") {
          setStatus("Enquiry contact channels are not set up yet, so this form cannot send a message.", true);
          return;
        }

        const message = buildMessage(new FormData(enquiryForm));
        if (encodeURIComponent(message).length > MAX_ENCODED_MESSAGE) {
          $("#description-error").textContent = "This description is too long to pass on in a chat message. Please shorten it.";
          enquiryForm.elements.description.setAttribute("aria-invalid", "true");
          enquiryForm.elements.description.focus();
          setStatus("Please shorten the project description.", true);
          return;
        }

        if (channel === "email") {
          window.location.href = contact.mailtoUrl("Project enquiry for CodeNest Software Studio", message);
          setStatus("Your email app should open with the message ready. Review it and press send there.", false);
          announceHandoff();
          return;
        }

        const whatsappUrl = contact.whatsappUrl(message);
        const opened = window.open(whatsappUrl, "_blank", "noopener,noreferrer");
        if (opened === null) {
          const link = document.createElement("a");
          link.href = whatsappUrl;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = "Open WhatsApp";
          formStatus.classList.remove("is-error");
          formStatus.replaceChildren("Your browser blocked the new tab. ", link, " to review and send your message.");
          return;
        }
        setStatus("Your message is ready. WhatsApp has opened so you can review and send it. Nothing has been sent yet.", false);
        announceHandoff();
      });

      const fab = $("#fab");
      if (supportsObserver) {
        const watched = { hero: $("#home"), form: enquiryForm };
        const inView = { hero: true, form: false };
        const fabObserver = new IntersectionObserver((entries) => {
          entries.forEach((entry) => { inView[entry.target === watched.hero ? "hero" : "form"] = entry.isIntersecting; });
          fab.classList.toggle("is-visible", !inView.hero && !inView.form);
        });
        fabObserver.observe(watched.hero);
        fabObserver.observe(watched.form);
      } else {
        fab.classList.add("is-visible");
      }

    })();
