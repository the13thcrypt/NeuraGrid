/* =========================================================
   NEURAGRID
   Shared JavaScript
   Vanilla JavaScript only
   ========================================================= */

"use strict";

/* ---------------------------------------------------------
   1. DOM READY
--------------------------------------------------------- */

document.addEventListener("DOMContentLoaded", () => {
    initializeNavigation();
    initializeYear();
    initializeRevealAnimations();
    initializeCareerForm();
    initializeContactForm();
    initializeCharacterCounters();
    initializeRoleButtons();
    initializeAnchorScrolling();
});


/* ---------------------------------------------------------
   2. MOBILE NAVIGATION
--------------------------------------------------------- */

function initializeNavigation() {
    const menuToggle = document.getElementById("menu-toggle");
    const primaryNavigation = document.getElementById("primary-navigation");

    if (!menuToggle || !primaryNavigation) {
        return;
    }

    const navLinks = primaryNavigation.querySelectorAll("a");

    menuToggle.addEventListener("click", () => {
        const isOpen = primaryNavigation.classList.toggle("is-open");

        menuToggle.setAttribute("aria-expanded", String(isOpen));

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation menu" : "Open navigation menu"
        );

        const icon = menuToggle.querySelector("i");

        if (icon) {
            icon.classList.toggle("fa-bars", !isOpen);
            icon.classList.toggle("fa-xmark", isOpen);
        }
    });

    navLinks.forEach((link) => {
        link.addEventListener("click", () => {
            closeMobileNavigation();
        });
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            closeMobileNavigation();
        }
    });

    window.addEventListener("resize", () => {
        if (window.innerWidth > 820) {
            closeMobileNavigation();
        }
    });

    function closeMobileNavigation() {
        primaryNavigation.classList.remove("is-open");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation menu");

        const icon = menuToggle.querySelector("i");

        if (icon) {
            icon.classList.remove("fa-xmark");
            icon.classList.add("fa-bars");
        }
    }
}


/* ---------------------------------------------------------
   3. CURRENT YEAR
--------------------------------------------------------- */

function initializeYear() {
    const yearElements = document.querySelectorAll(".current-year");

    const year = new Date().getFullYear();

    yearElements.forEach((element) => {
        element.textContent = String(year);
    });
}


/* ---------------------------------------------------------
   4. SCROLL REVEAL ANIMATION
--------------------------------------------------------- */

function initializeRevealAnimations() {
    const revealElements = document.querySelectorAll(".reveal");

    if (!revealElements.length) {
        return;
    }

    // Respect users who have requested reduced motion.
    if (
        window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
        revealElements.forEach((element) => {
            element.classList.add("revealed");
        });

        return;
    }

    if (!("IntersectionObserver" in window)) {
        revealElements.forEach((element) => {
            element.classList.add("revealed");
        });

        return;
    }

    const observer = new IntersectionObserver(
        (entries, observerInstance) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) {
                    return;
                }

                entry.target.classList.add("revealed");
                observerInstance.unobserve(entry.target);
            });
        },
        {
            threshold: 0.12,
            rootMargin: "0px 0px -35px 0px"
        }
    );

    revealElements.forEach((element, index) => {
        // Creates a subtle stagger without requiring additional CSS classes.
        element.style.transitionDelay = `${Math.min(index * 40, 280)}ms`;
        observer.observe(element);
    });
}


/* ---------------------------------------------------------
   5. CAREER FORM
--------------------------------------------------------- */

function initializeCareerForm() {
    const form = document.getElementById("career-form");

    if (!form) {
        return;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        clearFormErrors(form);

        const formData = new FormData(form);

        const name = normalizeText(formData.get("name"));
        const email = normalizeText(formData.get("email"));
        const role = normalizeText(formData.get("role"));
        const resume = normalizeText(formData.get("resume"));
        const coverLetter = normalizeText(formData.get("coverLetter"));

        let isValid = true;

        if (!isValidName(name)) {
            setFieldError(
                "career-name",
                "Please enter a valid name using letters, spaces, apostrophes, hyphens, or periods."
            );
            isValid = false;
        }

        if (!isValidEmail(email)) {
            setFieldError(
                "career-email",
                "Please enter a valid email address."
            );
            isValid = false;
        }

        if (!role) {
            setFieldError(
                "career-role",
                "Please select the role you are applying for."
            );
            isValid = false;
        }

        if (!isValidHttpUrl(resume)) {
            setFieldError(
                "career-resume",
                "Please provide a valid HTTPS or HTTP resume URL."
            );
            isValid = false;
        }

        if (coverLetter.length < 30) {
            setFieldError(
                "career-cover",
                "Please provide a cover letter of at least 30 characters."
            );
            isValid = false;
        }

        if (coverLetter.length > 2500) {
            setFieldError(
                "career-cover",
                "Your cover letter is too long."
            );
            isValid = false;
        }

        if (!isValid) {
            focusFirstInvalidField(form);
            return;
        }

        /*
         * IMPORTANT:
         * This static demo intentionally does not send candidate information
         * anywhere. Connect the form to a secure server-side endpoint before
         * deployment.
         */
        showSuccessMessage(
            "career-success",
            `Thanks, ${escapeHtml(name)}. Your application for ${escapeHtml(
                role
            )} has been validated locally. Connect this form to your secure backend to receive applications.`
        );

        form.reset();
        updateCounter("career-cover-count", 0, 2500);
    });
}


/* ---------------------------------------------------------
   6. CONTACT FORM
--------------------------------------------------------- */

function initializeContactForm() {
    const form = document.getElementById("contact-form");

    if (!form) {
        return;
    }

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        clearFormErrors(form);

        const formData = new FormData(form);

        /*
         * Honeypot:
         * Real users never interact with this visually hidden field.
         */
        const honeypot = normalizeText(formData.get("website"));

        if (honeypot) {
            // Silently stop probable automated submissions.
            return;
        }

        const name = normalizeText(formData.get("name"));
        const email = normalizeText(formData.get("email"));
        const company = normalizeText(formData.get("company"));
        const service = normalizeText(formData.get("service"));
        const message = normalizeText(formData.get("message"));

        let isValid = true;

        if (!isValidName(name)) {
            setFieldError(
                "contact-name",
                "Please enter a valid name."
            );
            isValid = false;
        }

        if (!isValidEmail(email)) {
            setFieldError(
                "contact-email",
                "Please enter a valid email address."
            );
            isValid = false;
        }

        if (company.length > 150) {
            setFieldError(
                "contact-company",
                "Company name is too long."
            );
            isValid = false;
        }

        if (!service) {
            setFieldError(
                "contact-service",
                "Please select a service."
            );
            isValid = false;
        }

        if (message.length < 20) {
            setFieldError(
                "contact-message",
                "Please provide at least 20 characters."
            );
            isValid = false;
        }

        if (message.length > 3000) {
            setFieldError(
                "contact-message",
                "Your message is too long."
            );
            isValid = false;
        }

        if (!isValid) {
            focusFirstInvalidField(form);
            return;
        }

        /*
         * This demo deliberately performs no network request.
         * A secure backend should perform server-side validation,
         * rate limiting, CSRF protection, spam filtering, and
         * appropriate output escaping.
         */
        showSuccessMessage(
            "contact-success",
            `Thanks, ${escapeHtml(name)}. Your message has passed the local validation checks. Connect this form to your secure backend to deliver the enquiry.`
        );

        form.reset();

        updateCounter("contact-message-count", 0, 3000);
    });
}


/* ---------------------------------------------------------
   7. CAREER ROLE BUTTONS
--------------------------------------------------------- */

function initializeRoleButtons() {
    const roleButtons = document.querySelectorAll(".apply-role-btn");
    const roleSelect = document.getElementById("career-role");
    const applicationSection = document.getElementById("application-section");

    if (!roleButtons.length || !roleSelect) {
        return;
    }

    roleButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const role = normalizeText(button.dataset.role);

            if (!role) {
                return;
            }

            const matchingOption = Array.from(roleSelect.options).find(
                (option) => option.value === role
            );

            if (matchingOption) {
                roleSelect.value = matchingOption.value;
            }

            if (applicationSection) {
                applicationSection.scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });
            }

            window.setTimeout(() => {
                roleSelect.focus();
            }, 500);
        });
    });
}


/* ---------------------------------------------------------
   8. CHARACTER COUNTERS
--------------------------------------------------------- */

function initializeCharacterCounters() {
    const counterMappings = [
        {
            inputId: "career-cover",
            counterId: "career-cover-count",
            max: 2500
        },
        {
            inputId: "contact-message",
            counterId: "contact-message-count",
            max: 3000
        }
    ];

    counterMappings.forEach((mapping) => {
        const input = document.getElementById(mapping.inputId);
        const counter = document.getElementById(mapping.counterId);

        if (!input || !counter) {
            return;
        }

        const update = () => {
            updateCounter(
                mapping.counterId,
                input.value.length,
                mapping.max
            );
        };

        input.addEventListener("input", update);

        update();
    });
}

function updateCounter(counterId, count, max) {
    const element = document.getElementById(counterId);

    if (!element) {
        return;
    }

    element.textContent = String(Math.min(count, max));
}


/* ---------------------------------------------------------
   9. FORM VALIDATION HELPERS
--------------------------------------------------------- */

function isValidName(value) {
    if (!value || value.length < 2 || value.length > 100) {
        return false;
    }

    /*
     * Supports Unicode letters plus common punctuation.
     * Prevents obvious markup characters from being accepted.
     */
    return /^[\p{L}\p{M} .'-]+$/u.test(value);
}

function isValidEmail(value) {
    if (!value || value.length > 150) {
        return false;
    }

    /*
     * This is intentionally conservative rather than attempting to
     * implement the entire RFC email grammar.
     */
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(value);
}

function isValidHttpUrl(value) {
    if (!value || value.length > 500) {
        return false;
    }

    try {
        const url = new URL(value);

        return (
            url.protocol === "https:" ||
            url.protocol === "http:"
        );
    } catch (error) {
        return false;
    }
}

function normalizeText(value) {
    if (value === null || value === undefined) {
        return "";
    }

    /*
     * Normalizes whitespace while preserving user-entered words.
     * HTML-escaping is applied separately when text is injected into HTML.
     */
    return String(value)
        .replace(/\u0000/g, "")
        .replace(/\s+/g, " ")
        .trim();
}


/* ---------------------------------------------------------
   10. SAFE HTML ESCAPING
--------------------------------------------------------- */

function escapeHtml(value) {
    const div = document.createElement("div");
    div.textContent = String(value);

    return div.innerHTML;
}


/* ---------------------------------------------------------
   11. FORM UI HELPERS
--------------------------------------------------------- */

function setFieldError(inputId, message) {
    const input = document.getElementById(inputId);
    const errorElement = document.querySelector(
        `[data-error-for="${inputId}"]`
    );

    if (!input) {
        return;
    }

    input.setAttribute("aria-invalid", "true");

    const group = input.closest(".form-group");

    if (group) {
        group.classList.add("has-error");
    }

    if (errorElement) {
        errorElement.textContent = message;
    }
}

function clearFormErrors(form) {
    const errorElements = form.querySelectorAll(".field-error");
    const errorGroups = form.querySelectorAll(".has-error");
    const invalidFields = form.querySelectorAll('[aria-invalid="true"]');

    errorElements.forEach((element) => {
        element.textContent = "";
    });

    errorGroups.forEach((group) => {
        group.classList.remove("has-error");
    });

    invalidFields.forEach((field) => {
        field.removeAttribute("aria-invalid");
    });
}

function focusFirstInvalidField(form) {
    const invalidField = form.querySelector(
        '[aria-invalid="true"]'
    );

    if (invalidField) {
        invalidField.focus();
    }
}

function showSuccessMessage(elementId, message) {
    const element = document.getElementById(elementId);

    if (!element) {
        return;
    }

    /*
     * message may contain HTML-escaped text for controlled insertion.
     * The function intentionally does not accept arbitrary raw HTML.
     */
    element.innerHTML = message;
    element.hidden = false;

    element.scrollIntoView({
        behavior: "smooth",
        block: "nearest"
    });
}


/* ---------------------------------------------------------
   12. SAME-PAGE ANCHOR SCROLLING
--------------------------------------------------------- */

function initializeAnchorScrolling() {
    const samePageLinks = document.querySelectorAll(
        'a[href^="#"]:not([href="#"])'
    );

    samePageLinks.forEach((link) => {
        link.addEventListener("click", (event) => {
            const targetId = link.getAttribute("href");

            if (!targetId) {
                return;
            }

            const target = document.querySelector(targetId);

            if (!target) {
                return;
            }

            event.preventDefault();

            target.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            /*
             * Update the URL without triggering a browser jump.
             */
            if (history.pushState) {
                history.pushState(null, "", targetId);
            }
        });
    });
}