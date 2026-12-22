/**
 * nexgen_web.js
 * NexGen Branding — Public Website / Login Page JS overrides (lightweight, no observer).
 */
(function () {
    "use strict";

    function applyBrandTitle(text) {
        if (!text) return text;
        return text
            .replace(/ERPNext/g, "NexGen ERP")
            .replace(/Frappe CRM/g, "NexGen CRM")
            .replace(/Frappe HRMS/g, "NexGen HRMS")
            .replace(/Frappe/g, "NexGen");
    }

    function patchTitle() {
        if (document.title) {
            document.title = applyBrandTitle(document.title);
        }
    }

    function hidePoweredBy() {
        document
            .querySelectorAll(".footer-powered, .powered-by, a[href*='frappe.io'], a[href*='erpnext.com']")
            .forEach((el) => {
                el.style.display = "none";
            });
    }

    function init() {
        patchTitle();
        hidePoweredBy();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
