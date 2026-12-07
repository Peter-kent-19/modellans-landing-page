/*
    reveal.js: content fades up into place as it scrolls into view.
    Add this line just before </body> on every page:
        <script src="reveal.js"></script>
    Content inside <section> or <main> with a .wrap container is animated automatically.
*/
(function () {
    "use strict";

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!("IntersectionObserver" in window) || reduceMotion) {
        window.revealRefresh = function () {};
        return;
    }

    /* Animation styles */
    var style = document.createElement("style");
    style.textContent =
        ".reveal {" +
        "    opacity: 0;" +
        "    transform: translateY(28px);" +
        "}" +
        ".reveal.in {" +
        "    opacity: 1;" +
        "    transform: none;" +
        "    transition: opacity .7s ease, transform .7s ease;" +
        "    transition-delay: var(--reveal-delay, 0s);" +
        "}";
    document.head.appendChild(style);

    /* Show an element: fade up, then clean up so normal hover effects work again */
    function show(el) {
        observer.unobserve(el);
        void el.offsetWidth; // make sure the hidden state is painted so the fade plays
        el.classList.add("in");

        var timer;

        function done(e) {
            if (e && (e.target !== el || e.propertyName !== "opacity")) return;
            clearTimeout(timer);
            el.removeEventListener("transitionend", done);
            el.classList.remove("reveal", "in");
            el.style.removeProperty("--reveal-delay");
        }

        el.addEventListener("transitionend", done);
        timer = setTimeout(done, 1500); // safety net if no transition runs
    }

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            // Also reveal anything already scrolled past (for example after jumping to #book)
            if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
                show(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: "0px 0px -5% 0px" });

    /* Mark an element, with a small stagger between siblings */
    function mark(el, index) {
        if (el.classList.contains("reveal")) return;
        el.style.setProperty("--reveal-delay", (index % 4) * 0.09 + "s");
        el.classList.add("reveal");
        observer.observe(el);
    }

    function isGroup(el) {
        var display = getComputedStyle(el).display;
        return el.children.length >= 2 &&
            (display === "grid" || (display === "flex" && el.children.length >= 3));
    }

    function markChildren(parent) {
        Array.prototype.forEach.call(parent.children, function (child, i) {
            mark(child, i);
        });
    }

    /* Work out what to animate inside one .wrap container */
    function collect(wrap) {
        var display = getComputedStyle(wrap).display;

        // A grid or flex container: animate its children
        if (display === "grid" || display === "flex") {
            markChildren(wrap);
            return;
        }

        Array.prototype.forEach.call(wrap.children, function (child, i) {
            if (isGroup(child)) {
                markChildren(child); // cards, tiles, product grids: animate each item
            } else {
                mark(child, i);
            }
        });
    }

    function scan() {
        document.querySelectorAll("main .wrap, section .wrap").forEach(function (wrap) {
            if (wrap.closest("header, footer, nav, .sheet")) return;
            collect(wrap);
        });

        var footer = document.querySelector("footer");
        if (footer) mark(footer, 0);
    }

    /* Call after you re-render a list, for example the store's product grid */
    window.revealRefresh = function (root) {
        if (root) {
            markChildren(root);
        } else {
            scan();
        }
    };

    scan();
})();
