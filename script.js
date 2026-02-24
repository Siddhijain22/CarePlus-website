/**
 * CarePlus Clinic - Core Logic
 * Optimized for performance and responsiveness
 */

// --- Constants & State ---
const DOM = {
    hamburger: document.getElementById("hamburger"),
    sidebar: document.getElementById("sidebar"),
    navItems: document.querySelectorAll(".sidebar li"),
    sections: document.querySelectorAll("section.box[id]"),
    backToTop: document.getElementById("backToTop"),
    header: document.querySelector('header'),
    revealEls: document.querySelectorAll(".reveal")
};

// --- Utilities ---
const throttle = (func, limit) => {
    let lastFunc;
    let lastRan;
    return function () {
        const context = this;
        const args = arguments;
        if (!lastRan) {
            func.apply(context, args);
            lastRan = Date.now();
        } else {
            clearTimeout(lastFunc);
            lastFunc = setTimeout(function () {
                if ((Date.now() - lastRan) >= limit) {
                    func.apply(context, args);
                    lastRan = Date.now();
                }
            }, limit - (Date.now() - lastRan));
        }
    }
};

// --- Sidebar Functional Logic ---
function initSidebar() {
    if (!DOM.hamburger || !DOM.sidebar) return;

    // Toggle Sidebar
    DOM.hamburger.addEventListener("click", (e) => {
        e.stopPropagation();
        DOM.sidebar.classList.toggle("active");
        createOverlay(DOM.sidebar.classList.contains("active"));
    });

    // Create/Remove Overlay for Mobile
    function createOverlay(show) {
        let overlay = document.getElementById("nav-overlay");
        if (show) {
            if (!overlay) {
                overlay = document.createElement("div");
                overlay.id = "nav-overlay";
                overlay.style.cssText = `
                    position: fixed; top: 0; left: 0; width: 100%; height: 100%;
                    background: rgba(0,0,0,0.3); z-index: 1000; backdrop-filter: blur(2px);
                `;
                document.body.appendChild(overlay);
                overlay.addEventListener("click", () => {
                    DOM.sidebar.classList.remove("active");
                    createOverlay(false);
                });
            }
        } else if (overlay) {
            overlay.remove();
        }
    }

    // Nav Item Clicks
    DOM.navItems.forEach(item => {
        item.addEventListener("click", () => {
            const targetId = item.getAttribute("data-target");
            const targetElement = document.getElementById(targetId);

            // UI Updates
            DOM.navItems.forEach(nav => nav.classList.remove("active"));
            item.classList.add("active");

            if (window.innerWidth <= 768) {
                DOM.sidebar.classList.remove("active");
                createOverlay(false);
            }

            // Smooth Scroll
            if (targetElement) {
                const headerHeight = DOM.header.offsetHeight || 70;
                window.scrollTo({
                    top: targetElement.offsetTop - headerHeight - 20,
                    behavior: "smooth"
                });
            }
        });
    });
}

// --- Slider Engine ---
function initSliders() {
    // Hero Slider (Dots)
    const heroSlider = document.querySelector("#heroSlider .slides");
    const dots = document.querySelectorAll("#heroSlider .dot");
    if (heroSlider && dots.length) {
        let heroIndex = 0;
        const updateHero = (idx) => {
            heroSlider.style.transform = `translateX(-${idx * 100}%)`;
            dots.forEach((d, i) => d.classList.toggle("active", i === idx));
        };

        dots.forEach((dot, i) => dot.addEventListener("click", () => {
            heroIndex = i;
            updateHero(heroIndex);
        }));

        setInterval(() => {
            heroIndex = (heroIndex + 1) % dots.length;
            updateHero(heroIndex);
        }, 5000);
    }

    // Arrow Sliders (Shared Logic)
    function setupArrowSlider(id) {
        const section = document.getElementById(id);
        if (!section) return;
        const slides = section.querySelector(".slides");
        const leftBtn = section.querySelector(".arrow.left");
        const rightBtn = section.querySelector(".arrow.right");
        if (!slides || !leftBtn || !rightBtn) return;

        let index = 0;
        const total = slides.children.length;
        const update = () => slides.style.transform = `translateX(-${index * 100}%)`;

        leftBtn.addEventListener("click", () => {
            index = (index - 1 + total) % total;
            update();
        });
        rightBtn.addEventListener("click", () => {
            index = (index + 1) % total;
            update();
        });
    }

    setupArrowSlider("serviceSlider");
    setupArrowSlider("testimonialSlider");
}

// --- Interaction Features ---
function initInteractions() {
    // Tabs
    const tabs = document.querySelectorAll(".split-header div");
    const contentP = document.querySelector(".tab-content p");
    const contentBtn = document.querySelector(".tab-content button");

    if (tabs.length && contentP && contentBtn) {
        tabs.forEach(tab => {
            tab.addEventListener("click", () => {
                tabs.forEach(t => t.classList.remove("active"));
                tab.classList.add("active");
                const isEmergency = tab.classList.contains("tab-b");
                contentP.textContent = isEmergency ? "Immediate response for urgent medical needs." : "Book your consultation with our specialists.";
                contentBtn.textContent = isEmergency ? "Emergency Call" : "Book Now";
            });
        });
    }

    // Scroll Effects (Reveal + BackToTop + Nav Highlight)
    const handleScroll = throttle(() => {
        const scrollPos = window.pageYOffset || document.documentElement.scrollTop;

        // Back To Top
        if (DOM.backToTop) {
            DOM.backToTop.classList.toggle("show", scrollPos > 300);
        }

        // Reveal Animations
        DOM.revealEls.forEach(el => {
            if (el.getBoundingClientRect().top < window.innerHeight * 0.85) {
                el.classList.add("active");
            }
        });

        // Nav Active State
        let current = "";
        DOM.sections.forEach(section => {
            if (scrollPos >= section.offsetTop - 150) {
                current = section.getAttribute("id");
            }
        });
        if (current) {
            DOM.navItems.forEach(item => {
                item.classList.toggle("active", item.getAttribute("data-target") === current);
            });
        }
    }, 100);

    window.addEventListener("scroll", handleScroll);

    if (DOM.backToTop) {
        DOM.backToTop.addEventListener("click", (e) => {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
        });
    }
}

// --- Bootstrap ---
document.addEventListener("DOMContentLoaded", () => {
    initSidebar();
    initSliders();
    initInteractions();

    // Initial scroll check for reveal elements
    window.dispatchEvent(new Event('scroll'));
});
