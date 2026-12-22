/**
 * nexgen_desk_v2.js
 * Lightweight Desk JS overrides for Frappe v15 & v16 (no polling, no global MutationObserver).
 */
(function () {
    "use strict";

    const HIDDEN_USER_MENU_LABELS = new Set([
        "My Settings",
        "Toggle Theme",
        "About",
        "Frappe Support",
        "Help",
        "Delete Demo Data",
        "Keyboard Shortcuts",
        "System Health",
        "NexGen Support",
        "ERPNext Support",
    ]);

    function applyBrandTitle(text) {
        if (!text) return text;
        return text
            .replace(/ERPNext/g, "NexGen ERP")
            .replace(/Frappe CRM/g, "NexGen CRM")
            .replace(/Frappe HRMS/g, "NexGen HRMS")
            .replace(/Frappe/g, "NexGen");
    }

    function getPrimaryBrand() {
        if (!window.frappe || !frappe.boot) return "NexGen ERP";
        const apps = (frappe.boot.apps || []).map((a) => (a.name || "").toLowerCase());
        if (apps.includes("crm")) return "NexGen CRM";
        if (apps.includes("hrms")) return "NexGen HRMS";
        return "NexGen ERP";
    }

    function patchBoot() {
        if (!window.frappe || !frappe.boot) return;

        const brand = getPrimaryBrand();
        const navbarLogo = frappe.boot.app_logo_url || "/assets/nexgen_branding/images/nexgen_logo_512x512.png";
        const appIconLogo = "/assets/nexgen_branding/images/nexgen_logo_512x512.png";

        frappe.boot.app_logo_url = navbarLogo;
        frappe.boot.app_name = brand;
        frappe.boot.app_title = brand;
        frappe.boot.brand_html = brand;

        if (frappe.boot.sysdefaults) {
            frappe.boot.sysdefaults.app_name = brand;
            frappe.boot.sysdefaults.brand_html = brand;
        }

        if (Array.isArray(frappe.boot.apps)) {
            frappe.boot.apps.forEach((app) => {
                const n = (app.name || "").toLowerCase();
                if (n.includes("erpnext")) {
                    app.title = "NexGen ERP";
                    app.logo = appIconLogo;
                } else if (n.includes("crm")) {
                    app.title = "NexGen CRM";
                    app.logo = appIconLogo;
                } else if (n.includes("hrms")) {
                    app.title = "NexGen HRMS";
                    app.logo = appIconLogo;
                } else if (n.includes("frappe")) {
                    app.title = applyBrandTitle(app.title || "");
                }
            });
        }

        frappe.boot.help_links = [];
    }

    function patchTitle() {
        if (document.title) {
            const updated = applyBrandTitle(document.title);
            if (updated !== document.title) document.title = updated;
        }
    }

    function hideUserDropdownItems() {
        // Only inspect open dropdown/menu items (a handful of nodes, <0.1ms)
        const selectors = [
            ".dropdown-navbar-user .dropdown-item",
            ".dropdown-navbar-user li",
            ".dropdown-menu.show .dropdown-item",
            ".dropdown-menu.show li",
            '[role="menu"] [role="menuitem"]',
            '[role="menu"] a',
            '[role="menu"] button',
        ].join(", ");

        document.querySelectorAll(selectors).forEach((el) => {
            const text = (el.textContent || "").trim();
            if (HIDDEN_USER_MENU_LABELS.has(text)) {
                const row = el.closest("li") || el;
                row.style.setProperty("display", "none", "important");
            }
        });
    }

    function init() {
        patchBoot();
        patchTitle();

        // Hide unwanted menu items only when a dropdown/avatar button is clicked
        document.addEventListener(
            "click",
            (e) => {
                if (
                    e.target.closest(
                        ".dropdown-toggle, .avatar, [data-toggle='dropdown'], [aria-haspopup='menu'], header button, .navbar button"
                    )
                ) {
                    setTimeout(hideUserDropdownItems, 10);
                }
            },
            true
        );

        if (window.frappe) {
            frappe.ready(() => {
                patchBoot();
                patchTitle();
            });
            if (frappe.router && frappe.router.on) {
                frappe.router.on("change", () => setTimeout(patchTitle, 50));
            }
            $(document).on("page-change", () => setTimeout(patchTitle, 50));
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
