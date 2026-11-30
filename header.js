(function () {
    const scriptUrl = document.currentScript && document.currentScript.src;
    const siteRoot = new URL(".", scriptUrl || window.location.href);
    const currentPath = window.location.pathname.toLowerCase();

    const links = [
        ["index.html", "Home"],
        ["people.html", "About Us"],
        ["program.html", "Our Programs"],
        ["impact.html", "Our Impact"],
        ["gallery.html", "Gallery"],
        ["partners.html", "Partner With Us"],
        ["donation.html", "Donate"],
        ["contact.html", "Contact"]
    ];

    const navigation = links.map(function (item) {
        const page = item[0];
        const label = item[1];

        const active = currentPath === new URL(page, siteRoot).pathname.toLowerCase() ? "active" : "";
        const current = active ? 'aria-current="page"' : "";
        const donate = page === "donation.html" ? "donate-link" : "";

        return `
            <a href="${new URL(page, siteRoot).href}" class="${active} ${donate}" ${current}>
                ${label}
            </a>
        `;
    }).join("");

    const header = `
        <header class="site-header">
            <a class="site-skip-link" href="#main-content">Skip to main content</a>
            <div class="site-nav-wrap">

                <a href="${new URL("index.html", siteRoot).href}" class="site-brand">
                    <img
                        src="${new URL("assets/logo.png", siteRoot).href}"
                        alt="All Eyes on Us Uganda Logo"
                    >

                    <span>
                        <strong>ALL EYES ON US</strong>
                        <b>UGANDA</b>
                        <small>Turning Talent Into Opportunity</small>
                    </span>
                </a>

                <button
                    class="site-menu-toggle"
                    id="siteMenuToggle"
                    aria-label="Open navigation"
                    aria-expanded="false"
                    aria-controls="siteMainNav"
                >
                    <span aria-hidden="true"></span>
                    <span aria-hidden="true"></span>
                    <span aria-hidden="true"></span>
                </button>

                <nav class="site-main-nav" id="siteMainNav" aria-label="Primary navigation">
                    ${navigation}
                </nav>

            </div>
        </header>

        <a
            class="whatsapp-float"
            href="https://wa.me/256705446043"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat with All Eyes on Us Uganda on WhatsApp"
        >
            <img
                src="${new URL("assets/whatsapp-icon.png", siteRoot).href}"
                alt=""
                aria-hidden="true"
            >
        </a>
    `;

    function installHeader() {
        const placeholder = document.getElementById("site-header");

        if (placeholder) {
            placeholder.innerHTML = header;
        }

        const toggle = document.getElementById("siteMenuToggle");
        const nav = document.getElementById("siteMainNav");

        if (!toggle || !nav) return;

        toggle.addEventListener("click", function () {
            const opened = nav.classList.toggle("open");

            toggle.setAttribute("aria-label", opened ? "Close navigation" : "Open navigation");
            toggle.setAttribute("aria-expanded", String(opened));
        });

        nav.querySelectorAll("a").forEach(function (link) {
            link.addEventListener("click", function () {
                nav.classList.remove("open");
                toggle.setAttribute("aria-label", "Open navigation");
                toggle.setAttribute("aria-expanded", "false");
            });
        });

        document.addEventListener("keydown", function (event) {
            if (event.key !== "Escape" || !nav.classList.contains("open")) return;

            nav.classList.remove("open");
            toggle.setAttribute("aria-label", "Open navigation");
            toggle.setAttribute("aria-expanded", "false");
            toggle.focus();
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", installHeader);
    } else {
        installHeader();
    }
})();