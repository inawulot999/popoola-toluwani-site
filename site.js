(function () {
  "use strict";

  // Vercel Web Analytics is privacy-friendly and only runs on deployed sites,
  // not local previews or the parallel GitHub Pages host.
  function loadVercelWebAnalytics() {
    var hostname = window.location.hostname;
    var isLocal = /^(localhost|127(?:\.\d{1,3}){3}|\[::1\])$/i.test(hostname);
    var isGitHubPages = /(^|\.)github\.io$/i.test(hostname);
    if (isLocal || isGitHubPages || document.getElementById("vercel-web-analytics")) return;

    window.va = window.va || function () {
      (window.vaq = window.vaq || []).push(arguments);
    };
    var script = document.createElement("script");
    script.id = "vercel-web-analytics";
    script.async = true;
    script.src = "/_vercel/insights/script.js";
    document.head.appendChild(script);
  }

  loadVercelWebAnalytics();

  var root = document.documentElement;
  function updateBrowserThemeColor() {
    var meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.setAttribute("content", root.getAttribute("data-theme") === "dark" ? "#101a29" : "#f7f6f2");
  }
  var reducedQuery = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  var reduceMotion = !!(reducedQuery && reducedQuery.matches);
  var savedTheme = null;
  try { savedTheme = window.localStorage.getItem("pt-theme"); } catch (error) {}
  if (savedTheme === "dark") root.setAttribute("data-theme", "dark");
  updateBrowserThemeColor();

  function iconMoon() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.1A8.6 8.6 0 0 1 8.9 3.8 8.7 8.7 0 1 0 20.2 15.1Z"/></svg>'; }
  function iconSun() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>'; }
  function iconMenu() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'; }
  function iconClose() { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>'; }

  var header = document.querySelector(".site-header");
  var nav = header && header.querySelector(".nav");
  var brand = header && header.querySelector(".brand");
  var tools = null;
  var theme = null;
  var menu = null;
  var indicator = null;

  function closeMenu() {
    if (!nav || !menu) return;
    nav.classList.remove("is-open");
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Open navigation menu");
    menu.title = "Open navigation menu";
    menu.innerHTML = iconMenu();
  }

  if (header && nav && brand) {
    if (!nav.id) nav.id = "primary-navigation";
    tools = document.createElement("div");
    tools.className = "header-tools";
    theme = document.createElement("button");
    theme.type = "button";
    theme.className = "theme-toggle";
    theme.setAttribute("aria-label", root.getAttribute("data-theme") === "dark" ? "Switch to light theme" : "Switch to dark theme");
    theme.title = theme.getAttribute("aria-label");
    theme.innerHTML = root.getAttribute("data-theme") === "dark" ? iconSun() : iconMoon();

    menu = document.createElement("button");
    menu.type = "button";
    menu.className = "menu-toggle";
    menu.setAttribute("aria-controls", nav.id);
    menu.setAttribute("aria-expanded", "false");
    menu.setAttribute("aria-label", "Open navigation menu");
    menu.title = "Open navigation menu";
    menu.innerHTML = iconMenu();
    tools.appendChild(theme);
    tools.appendChild(menu);
    brand.after(tools);

    function placeControls() {
      if (window.innerWidth <= 760) {
        if (theme.parentNode !== tools) tools.appendChild(theme);
        if (menu.parentNode !== tools) tools.appendChild(menu);
      } else {
        var cta = nav.querySelector(".nav-cta") || nav.querySelector(".btn");
        if (cta && cta.nextElementSibling !== theme) cta.after(theme);
        else if (!cta && theme.parentNode !== nav) nav.appendChild(theme);
        if (menu.parentNode !== tools) tools.appendChild(menu);
        closeMenu();
      }
      updateNavIndicator();
    }

    function setTheme(dark) {
      if (dark) root.setAttribute("data-theme", "dark");
      else root.removeAttribute("data-theme");
      updateBrowserThemeColor();
      theme.innerHTML = dark ? iconSun() : iconMoon();
      theme.setAttribute("aria-label", dark ? "Switch to light theme" : "Switch to dark theme");
      theme.title = theme.getAttribute("aria-label");
      try { window.localStorage.setItem("pt-theme", dark ? "dark" : "light"); } catch (error) {}
    }

    theme.addEventListener("click", function () {
      setTheme(root.getAttribute("data-theme") !== "dark");
    });
    menu.addEventListener("click", function () {
      var open = menu.getAttribute("aria-expanded") !== "true";
      if (open) {
        nav.classList.add("is-open");
        menu.setAttribute("aria-expanded", "true");
        menu.setAttribute("aria-label", "Close navigation menu");
        menu.title = "Close navigation menu";
        menu.innerHTML = iconClose();
      } else closeMenu();
    });
    nav.addEventListener("click", function (event) {
      if (event.target && event.target.closest && event.target.closest("a")) closeMenu();
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });
    placeControls();

    indicator = document.createElement("span");
    indicator.className = "nav-indicator";
    indicator.setAttribute("aria-hidden", "true");
    nav.appendChild(indicator);
  }

  function normalizedPath(value) {
    var path = value || "/";
    return path.length > 1 ? path.replace(/\/+$/, "") + "/" : "/";
  }

  function setPageNavState() {
    if (!nav) return;
    var currentPath = normalizedPath(window.location.pathname);
    var links = nav.querySelectorAll("a[href]");
    links.forEach(function (link) {
      var url;
      try { url = new URL(link.href, window.location.href); } catch (error) { return; }
      if (url.origin !== window.location.origin) return;
      var linkPath = normalizedPath(url.pathname);
      var homeAlias = linkPath === "/" && (currentPath === "/" || currentPath === "/index.html");
      if (linkPath === currentPath || homeAlias) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function updateNavIndicator(target) {
    if (!nav || !indicator || window.innerWidth <= 760) return;
    var active = target || nav.querySelector('a[aria-current="location"]') || nav.querySelector('a[aria-current="page"]') || nav.querySelector('a[href="./"], a[href="../"]');
    if (!active || !active.offsetParent) {
      indicator.style.opacity = "0";
      return;
    }
    var navRect = nav.getBoundingClientRect();
    var linkRect = active.getBoundingClientRect();
    indicator.style.width = Math.max(0, linkRect.width) + "px";
    indicator.style.transform = "translateX(" + Math.round(linkRect.left - navRect.left) + "px)";
    indicator.style.opacity = "1";
  }

  setPageNavState();

  function setupPageTransitions() {
    if (reduceMotion) return;
    root.classList.add("motion-ready");
    document.body.classList.add("page-enter");
    window.requestAnimationFrame(function () { document.body.classList.add("page-entered"); });
    if (!nav) return;
    document.addEventListener("click", function (event) {
      var link = event.target && event.target.closest ? event.target.closest("a[href]") : null;
      if (!link || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (link.target === "_blank" || link.hasAttribute("download")) return;
      var destination;
      try { destination = new URL(link.href, window.location.href); } catch (error) { return; }
      if (destination.origin !== window.location.origin) return;
      if (destination.pathname === window.location.pathname && destination.hash) return;
      event.preventDefault();
      document.body.classList.add("page-leaving");
      window.setTimeout(function () { window.location.href = destination.href; }, 300);
    });
  }

  function setupScrollReveal() {
    if (reduceMotion) {
      root.classList.add("motion-reduced");
      return;
    }
    if (!("IntersectionObserver" in window)) {
      document.querySelectorAll("main > section, .audience-tags, .grid .card, .steps article, .about-grid, .contact-panel").forEach(function (item) {
        item.classList.add("is-revealed");
      });
      return;
    }
    var revealTargets = [];
    document.querySelectorAll("main > section:not(.hero-section), .audience-tags, .grid .card, .steps article, .about-grid, .contact-panel, .legal-note").forEach(function (item) {
      item.classList.add("reveal-on-scroll");
      revealTargets.push(item);
    });
    document.querySelectorAll(".grid .card").forEach(function (item, index) {
      item.style.setProperty("--stagger-delay", Math.min(index * 100, 500) + "ms");
    });
    document.querySelectorAll(".steps article").forEach(function (item, index) {
      item.style.setProperty("--stagger-delay", index * 100 + "ms");
    });
    root.classList.add("motion-ready");
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-revealed");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -35px 0px" });
    revealTargets.forEach(function (item) { observer.observe(item); });
  }

  function setupHeroEntrance() {
    if (reduceMotion || !document.querySelector(".hero-copy")) return;
    root.classList.add("hero-motion-ready");
    var audience = document.querySelectorAll(".audience-tags span");
    audience.forEach(function (item, index) {
      item.style.setProperty("--audience-delay", Math.min(index * 90, 450) + "ms");
    });
  }

  function setupScrollControls() {
    var progress = document.createElement("div");
    progress.className = "scroll-progress";
    progress.setAttribute("role", "progressbar");
    progress.setAttribute("aria-label", "Page scroll progress");
    progress.setAttribute("aria-valuemin", "0");
    progress.setAttribute("aria-valuemax", "100");
    progress.setAttribute("aria-valuenow", "0");
    document.body.appendChild(progress);

    var backToTop = Array.prototype.find.call(document.querySelectorAll(".site-footer a[href='#main-content']"), function (link) {
      return /back to top/i.test(link.textContent || "");
    });
    if (backToTop) {
      backToTop.classList.add("back-to-top");
      backToTop.setAttribute("aria-label", "Back to top");
      backToTop.tabIndex = -1;
    }

    var homePage = normalizedPath(window.location.pathname) === "/" || normalizedPath(window.location.pathname) === "/index.html";
    var sectionMap = [];
    if (homePage && nav) {
      var serviceSection = document.querySelector(".grid") && document.querySelector(".grid").closest("section");
      var sections = [
        { selector: ".hero-section", href: "/" },
        { element: serviceSection, href: "/services/" },
        { selector: ".about", href: "/about/" },
        { selector: ".contact", href: "/contact/" }
      ];
      sectionMap = sections.map(function (entry) {
        return { element: entry.element || document.querySelector(entry.selector), href: entry.href };
      }).filter(function (entry) { return !!entry.element; });
    }

    var lastY = window.scrollY || 0;
    var rafPending = false;
    function update() {
      rafPending = false;
      var y = window.scrollY || window.pageYOffset || 0;
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var amount = Math.max(0, Math.min(1, y / max));
      progress.style.transform = "scaleX(" + amount + ")";
      progress.setAttribute("aria-valuenow", String(Math.round(amount * 100)));

      if (header) {
        header.classList.toggle("is-scrolled", y > 80);
        if (y <= 80) header.classList.remove("is-hidden");
        else if (y > lastY + 3) header.classList.add("is-hidden");
        else if (y < lastY - 3) header.classList.remove("is-hidden");
      }
      if (backToTop) {
        var visible = y > 420;
        backToTop.classList.toggle("is-visible", visible);
        backToTop.tabIndex = visible ? 0 : -1;
        backToTop.setAttribute("aria-hidden", visible ? "false" : "true");
      }
      if (sectionMap.length && nav) {
        var active = sectionMap[0];
        sectionMap.forEach(function (entry) {
          if (entry.element.getBoundingClientRect().top <= window.innerHeight * 0.45) active = entry;
        });
        var activeLink = Array.prototype.find.call(nav.querySelectorAll('a[href]'), function (link) {
          try { return normalizedPath(new URL(link.href, location.href).pathname) === normalizedPath(active.href); } catch (error) { return false; }
        });
        nav.querySelectorAll('a[aria-current="location"]').forEach(function (link) { link.removeAttribute("aria-current"); });
        if (activeLink && activeLink.getAttribute("aria-current") !== "page") activeLink.setAttribute("aria-current", "location");
        updateNavIndicator(activeLink);
      } else updateNavIndicator();
      lastY = y;
    }
    window.addEventListener("scroll", function () {
      if (rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    window.addEventListener("resize", function () {
      if (rafPending) return;
      rafPending = true;
      window.requestAnimationFrame(update);
    }, { passive: true });
    update();
  }

  function setupReviewCarousel() {
    var track = document.querySelector(".review-track");
    if (!track) return;
    var slides = Array.prototype.slice.call(track.querySelectorAll(".review-card"));
    var previous = document.querySelector(".review-previous");
    var next = document.querySelector(".review-next");
    var count = document.querySelector(".review-carousel-count");
    if (!slides.length || !previous || !next || !count) return;
    var activeIndex = 0;
    var framePending = false;

    function nearestSlide() {
      var trackLeft = track.getBoundingClientRect().left;
      var bestIndex = 0;
      var bestDistance = Infinity;
      slides.forEach(function (slide, index) {
        var distance = Math.abs(slide.getBoundingClientRect().left - trackLeft);
        if (distance < bestDistance) {
          bestDistance = distance;
          bestIndex = index;
        }
      });
      return bestIndex;
    }

    function updateControls() {
      activeIndex = nearestSlide();
      count.textContent = String(activeIndex + 1) + " / " + String(slides.length);
      previous.disabled = activeIndex === 0;
      next.disabled = activeIndex === slides.length - 1;
      slides.forEach(function (slide, index) {
        if (index === activeIndex) slide.setAttribute("aria-current", "true");
        else slide.removeAttribute("aria-current");
      });
    }

    function moveBy(direction) {
      var targetIndex = Math.max(0, Math.min(slides.length - 1, activeIndex + direction));
      var trackLeft = track.getBoundingClientRect().left;
      var targetLeft = track.scrollLeft + slides[targetIndex].getBoundingClientRect().left - trackLeft;
      track.scrollTo({ left: targetLeft, behavior: reduceMotion ? "auto" : "smooth" });
    }

    previous.addEventListener("click", function () { moveBy(-1); });
    next.addEventListener("click", function () { moveBy(1); });
    track.addEventListener("keydown", function (event) {
      if (event.key === "ArrowLeft") { event.preventDefault(); moveBy(-1); }
      if (event.key === "ArrowRight") { event.preventDefault(); moveBy(1); }
    });
    track.addEventListener("scroll", function () {
      if (framePending) return;
      framePending = true;
      window.requestAnimationFrame(function () {
        framePending = false;
        updateControls();
      });
    }, { passive: true });
    window.addEventListener("resize", updateControls, { passive: true });
    updateControls();
  }

  function setupReviewLightbox() {
    var dialog = document.querySelector(".review-lightbox");
    if (!dialog) return;
    var image = dialog.querySelector(".review-lightbox-image");
    var title = dialog.querySelector("#review-lightbox-title");
    document.querySelectorAll(".review-expand").forEach(function (button) {
      button.addEventListener("click", function () {
        var source = button.getAttribute("data-review-src");
        image.src = source;
        image.alt = button.getAttribute("data-review-alt") || "Expanded client review screenshot";
        title.textContent = button.getAttribute("data-review-label") || "Expanded client review";
        if (typeof dialog.showModal === "function") dialog.showModal();
        else window.open(source, "_blank", "noopener,noreferrer");
      });
    });
    dialog.addEventListener("click", function (event) {
      if (event.target === dialog) dialog.close();
    });
    dialog.addEventListener("close", function () {
      image.removeAttribute("src");
      image.alt = "";
    });
  }

  setupReviewCarousel();
  setupReviewLightbox();
  setupPageTransitions();
  setupHeroEntrance();
  setupScrollReveal();
  setupScrollControls();

  if (header) window.addEventListener("resize", function () {
    if (window.innerWidth > 760) closeMenu();
    updateNavIndicator();
  }, { passive: true });
}());
/* ===== Animation pack 2026-12-25 ===== */
(function(){
"use strict";
var reduced=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
var root=document.documentElement;
/* 11 skeleton handoff */
if(!reduced){var sk=document.createElement("div");sk.className="skeleton-overlay";sk.setAttribute("aria-hidden","true");sk.innerHTML='<div class="skel" style="height:54px;width:46%"></div><div class="skel" style="height:180px"></div><div class="skel" style="height:26px;width:72%"></div><div class="skel" style="height:26px;width:58%"></div>';document.body.appendChild(sk);
var skDone=function(){setTimeout(function(){sk.classList.add("done");setTimeout(function(){sk.remove()},600)},reduced?0:420)};
if(document.readyState==="complete")skDone();else addEventListener("load",skDone);setTimeout(skDone,1800);}
/* 2 toast stack + 4 checkmark draw + 6 delete collapse */
var stack=document.createElement("div");stack.className="toast-stack";stack.setAttribute("aria-live","polite");document.body.appendChild(stack);
function collapse(el){el.style.height=el.offsetHeight+"px";el.classList.add("collapsing");requestAnimationFrame(function(){el.style.height="0";el.style.paddingTop="0";el.style.paddingBottom="0";el.style.margin="0";setTimeout(function(){el.remove()},420)})}
function toast(msg){var t=document.createElement("div");t.className="toast";t.innerHTML='<svg class="check-draw" viewBox="0 0 52 52"><circle cx="26" cy="26" r="24"/><path d="M15 27l7 7 15-16"/></svg><span></span><button aria-label="Dismiss">×</button>';t.querySelector("span").textContent=msg;t.querySelector("button").onclick=function(){collapse(t)};stack.appendChild(t);while(stack.children.length>4)stack.firstChild.remove();setTimeout(function(){if(t.parentNode)collapse(t)},4200);return t}
window.__toast=toast;
/* dismissible banner (delete collapse demo, non-intrusive) */
var banner=document.createElement("div");banner.className="dismiss-banner";banner.innerHTML='<span>Remote support, worldwide — contact us for more information.</span><button aria-label="Dismiss banner">×</button>';
banner.querySelector("button").onclick=function(){collapse(banner);try{localStorage.setItem("pt-banner","off")}catch(e){}};
try{if(localStorage.getItem("pt-banner")!=="off"&&document.querySelector("main"))document.querySelector("main").prepend(banner)}catch(e){}
/* 1 dark mode wipe + 7 toggle squash */
var themeBtn=document.querySelector(".theme-toggle");
if(themeBtn){themeBtn.addEventListener("click",function(ev){
  themeBtn.classList.remove("toggle-squash");void themeBtn.offsetWidth;themeBtn.classList.add("toggle-squash");
  if(reduced)return; /* existing handler toggles */
  ev.stopImmediatePropagation();ev.preventDefault();
  var dark=root.getAttribute("data-theme")!=="dark";
  var r=themeBtn.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
  var wipe=document.createElement("div");wipe.className="theme-wipe";var size=Math.hypot(innerWidth,innerHeight)*2.2;
  wipe.style.cssText="left:"+x+"px;top:"+y+"px;width:"+size+"px;height:"+size+"px;background:"+(dark?"#101a29":"#f7f6f2");
  document.body.appendChild(wipe);requestAnimationFrame(function(){wipe.classList.add("go")});
  setTimeout(function(){
    if(dark)root.setAttribute("data-theme","dark");else root.removeAttribute("data-theme");
    try{localStorage.setItem("pt-theme",dark?"dark":"light")}catch(e){}
    var meta=document.querySelector('meta[name="theme-color"]');if(meta)meta.setAttribute("content",dark?"#101a29":"#f7f6f2");
    themeBtn.setAttribute("aria-label",dark?"Switch to light theme":"Switch to dark theme");themeBtn.title=themeBtn.getAttribute("aria-label");
    themeBtn.innerHTML=dark?'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/></svg>':'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.2 15.1A8.6 8.6 0 0 1 8.9 3.8 8.7 8.7 0 1 0 20.2 15.1Z"/></svg>';
    wipe.style.transition="opacity .35s";wipe.style.opacity="0";setTimeout(function(){wipe.remove()},400);
    toast(dark?"Dark mode on":"Light mode on");
  },340);
},true);}
var menuBtn=document.querySelector(".menu-toggle"),nav=document.querySelector(".nav");
/* 13 origin aware menu + 7 squash */
if(menuBtn&&nav){menuBtn.addEventListener("click",function(){menuBtn.classList.remove("toggle-squash");void menuBtn.offsetWidth;menuBtn.classList.add("toggle-squash");
 var r=menuBtn.getBoundingClientRect(),nr=nav.getBoundingClientRect();nav.style.setProperty("--menu-origin",(r.left+r.width/2-nr.left)+"px "+Math.max(0,r.top-nr.top)+"px");},true);}
/* 10 tap pill glide (hover/focus) */
var indicator=document.querySelector(".nav-indicator");
if(nav&&indicator){var glide=function(a){if(innerWidth<=760)return;var nr=nav.getBoundingClientRect(),lr=a.getBoundingClientRect();indicator.style.width=lr.width+"px";indicator.style.transform="translateX("+Math.round(lr.left-nr.left)+"px)";indicator.style.opacity="1"};
 nav.querySelectorAll("a[href]:not(.btn)").forEach(function(a){a.addEventListener("mouseenter",function(){glide(a)});a.addEventListener("focus",function(){glide(a)})});
 nav.addEventListener("mouseleave",function(){var cur=nav.querySelector('a[aria-current="page"],a[aria-current="location"]');if(cur)glide(cur)});}
/* 14 search expand */
var header=document.querySelector(".site-header");
if(header){var wrap=document.createElement("div");wrap.className="search-wrap";
 wrap.innerHTML='<input class="search-input" type="search" placeholder="Search services…" aria-label="Search services"><button class="search-btn" aria-label="Search services" aria-expanded="false">⌕</button>';
 var tools=header.querySelector(".header-tools");(tools||header).appendChild(wrap);
 var sBtn=wrap.querySelector(".search-btn"),sIn=wrap.querySelector(".search-input");
 sBtn.onclick=function(){var open=wrap.classList.toggle("open");sBtn.setAttribute("aria-expanded",open);if(open)sIn.focus();else{sIn.value="";filterCards("")}};
 function filterCards(q){q=q.trim().toLowerCase();var n=0;document.querySelectorAll(".card").forEach(function(c){var hit=!q||c.textContent.toLowerCase().includes(q);c.classList.toggle("hidden-by-search",!hit);if(hit)n++});return n}
 var deb;sIn.addEventListener("input",function(){clearTimeout(deb);deb=setTimeout(function(){var n=filterCards(sIn.value);if(sIn.value.trim())toast(n+" matching service"+(n===1?"":"s"))},350)});
 sIn.addEventListener("keydown",function(e){if(e.key==="Escape"){wrap.classList.remove("open");sIn.value="";filterCards("")}});}
/* 3 swipe actions + 5 carousel depth */
document.querySelectorAll(".grid").forEach(function(g){g.classList.add("swipe-carousel");
 function depth(){var gr=g.getBoundingClientRect(),cx=gr.left+gr.width/2;g.querySelectorAll(".card").forEach(function(c){var r=c.getBoundingClientRect(),d=Math.min(1,Math.abs(r.left+r.width/2-cx)/Math.max(1,gr.width/2));if(innerWidth<=760&&!reduced){c.style.transform="scale("+(1-d*.07)+") rotateY("+((r.left+r.width/2<cx?1:-1)*d*7)+"deg)";c.classList.toggle("depth-dim",d>.55)}else if(!c.dataset.tilting){c.style.transform="";c.classList.remove("depth-dim")}})}
 g.addEventListener("scroll",function(){requestAnimationFrame(depth)},{passive:true});addEventListener("resize",depth);depth();});
/* 15 velocity tilt + 16 liquid heart */
var favs=[];try{favs=JSON.parse(localStorage.getItem("pt-favs")||"[]")}catch(e){}
document.querySelectorAll(".card").forEach(function(card,i){
 var title=(card.querySelector("h3,h2")||{}).textContent||("card-"+i);var id=title.trim();
 var heart=document.createElement("button");heart.className="liquid-heart"+(favs.includes(id)?" fav":"");heart.setAttribute("aria-label","Save "+id+" as favourite");heart.setAttribute("aria-pressed",favs.includes(id));
 heart.innerHTML='<svg viewBox="0 0 24 24"><defs><clipPath id="hc'+i+'"><path d="M12 21s-8-5.5-8-11a4.6 4.6 0 0 1 8-3.2A4.6 4.6 0 0 1 20 10c0 5.5-8 11-8 11z"/></clipPath></defs><g clip-path="url(#hc'+i+')"><rect class="heart-fill" x="0" y="0" width="24" height="24" fill="#C9A227"/></g><path class="heart-outline" d="M12 21s-8-5.5-8-11a4.6 4.6 0 0 1 8-3.2A4.6 4.6 0 0 1 20 10c0 5.5-8 11-8 11z"/></svg>';
 heart.onclick=function(ev){ev.preventDefault();var on=heart.classList.toggle("fav");heart.setAttribute("aria-pressed",on);
  favs=on?favs.concat(id):favs.filter(function(f){return f!==id});try{localStorage.setItem("pt-favs",JSON.stringify(favs))}catch(e){}
  toast(on?"Saved to favourites":"Removed from favourites")};
 card.appendChild(heart);
 if(!reduced&&matchMedia("(hover:hover)").matches){var lastX=0,lastT=0;
  card.addEventListener("pointermove",function(e){var now=performance.now(),vx=lastT?(e.clientX-lastX)/Math.max(1,now-lastT):0;lastX=e.clientX;lastT=now;
   var r=card.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;
   card.dataset.tilting="1";card.style.transform="perspective(900px) rotateY("+(px*7+Math.max(-6,Math.min(6,vx*4)))+"deg) rotateX("+(-py*7)+"deg) translateY(-3px)"});
  card.addEventListener("pointerleave",function(){delete card.dataset.tilting;card.style.transform=""});}
});
/* 9 magnetic button + 12 button to progress */
document.querySelectorAll(".btn").forEach(function(btn){
 var bar=document.createElement("span");bar.className="btn-progress";btn.appendChild(bar);
 if(!reduced&&matchMedia("(hover:hover)").matches){btn.classList.add("magnetic");
  btn.addEventListener("pointermove",function(e){var r=btn.getBoundingClientRect();btn.style.transform="translate("+((e.clientX-r.left-r.width/2)*.18)+"px,"+((e.clientY-r.top-r.height/2)*.28)+"px)"});
  btn.addEventListener("pointerleave",function(){btn.style.transform=""});}
 btn.addEventListener("click",function(){btn.classList.remove("progressing");void btn.offsetWidth;btn.classList.add("progressing");
  if(/wa\.link|whatsapp/i.test(btn.href||""))toast("Opening WhatsApp…");
  else if(/mailto:/i.test(btn.href||""))toast("Opening your email…");});
});
/* 8 hold to confirm (hold to copy email) */
var footerContact=document.querySelector(".footer-contact")||document.querySelector(".contact-panel")||document.querySelector("footer");
if(footerContact){var hold=document.createElement("button");hold.type="button";hold.className="btn hold-btn";hold.textContent="Hold to copy email";var hb=document.createElement("span");hb.className="btn-progress";hold.appendChild(hb);hold.style.marginTop="12px";
 var timer=null,done=false;
 function startHold(){done=false;hold.classList.add("holding");timer=setTimeout(function(){done=true;
   var email="popoolatoluwanifaith@gmail.com";
   if(navigator.clipboard)navigator.clipboard.writeText(email).then(function(){toast("Email copied")},function(){toast(email)});
   else toast(email);
   hold.classList.remove("holding")},920)}
 function cancelHold(){clearTimeout(timer);hold.classList.remove("holding")}
 hold.addEventListener("pointerdown",startHold);["pointerup","pointerleave","pointercancel"].forEach(function(ev){hold.addEventListener(ev,cancelHold)});
 hold.addEventListener("keydown",function(e){if((e.key==="Enter"||e.key===" ")&&!timer)startHold()});
 hold.addEventListener("keyup",cancelHold);
 footerContact.appendChild(hold);}
})();
