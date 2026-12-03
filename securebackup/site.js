// Secure Backup website behaviour. No dependencies.
(function () {
  "use strict";
  var REPO = "abdulwalidal/secure-backup";
  var RELEASES = "https://github.com/" + REPO + "/releases";

  // Theme toggle
  var toggle = document.getElementById("theme-toggle");
  if (toggle) {
    toggle.addEventListener("click", function () {
      var light = document.documentElement.getAttribute("data-theme") === "light";
      if (light) document.documentElement.removeAttribute("data-theme");
      else document.documentElement.setAttribute("data-theme", "light");
      try { localStorage.setItem("theme", light ? "dark" : "light"); } catch (e) {}
    });
  }

  // Mobile navigation
  var menuBtn = document.getElementById("menu-btn");
  var links = document.getElementById("nav-links");
  if (menuBtn && links) {
    menuBtn.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    links.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        links.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Screenshot tour tabs
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[role=tab]"));
  tabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      tabs.forEach(function (t) {
        var selected = t === tab;
        t.setAttribute("aria-selected", selected ? "true" : "false");
        t.tabIndex = selected ? 0 : -1;
        var panel = document.getElementById(t.getAttribute("aria-controls"));
        if (panel) panel.classList.toggle("active", selected);
      });
    });
    tab.addEventListener("keydown", function (e) {
      var i = tabs.indexOf(tab);
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        var next = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        next.focus(); next.click(); e.preventDefault();
      }
    });
  });

  // Reveal on scroll
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  // Footer year
  document.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  // Download buttons: detect the visitor's OS, then fill in links from the latest release.
  var ua = navigator.userAgent || "";
  var os = /Windows/i.test(ua) ? "windows" : /Mac OS X|Macintosh/i.test(ua) ? "macos" : /Linux|X11/i.test(ua) ? "linux" : null;
  var osNames = { windows: "Windows", macos: "macOS", linux: "Linux" };
  var hero = document.getElementById("hero-download");
  var heroLabel = document.getElementById("hero-download-label");
  if (os) {
    var card = document.querySelector('[data-os="' + os + '"]');
    if (card) card.classList.add("recommended");
    if (heroLabel) heroLabel.textContent = "Download for " + osNames[os];
  }

  // Release files are named Secure-Backup-<version>-<os>-<arch>.<ext>
  // (older Tauri default names are still recognised as a fallback).
  var matchers = {
    "dl-deb": /linux-x64\.deb$|(amd64|x86_64)\.deb$/i,
    "dl-deb-arm": /linux-arm64\.deb$|(arm64|aarch64)\.deb$/i,
    "dl-rpm": /linux-x64\.rpm$|x86_64\.rpm$/i,
    "dl-rpm-arm": /linux-arm64\.rpm$|aarch64\.rpm$/i,
    "dl-appimage": /linux-x64\.appimage$|(amd64|x86_64)\.appimage$/i,
    "dl-appimage-arm": /linux-arm64\.appimage$|(arm64|aarch64)\.appimage$/i,
    "dl-exe": /windows-x64-setup\.exe$|x64-setup\.exe$/i,
    "dl-msi": /windows-x64\.msi$|x64.*\.msi$/i,
    "dl-dmg": /\.dmg$/i
  };
  var primaryFor = { linux: "dl-appimage", windows: "dl-exe", macos: "dl-dmg" };
  if (os === "linux" && /aarch64|arm64/i.test(ua)) primaryFor.linux = "dl-appimage-arm";
  var releaseLine = document.getElementById("release-line");

  if (!document.getElementById("downloads")) return;
  fetch("https://api.github.com/repos/" + REPO + "/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (rel) {
      if (!rel || !rel.assets) {
        if (releaseLine) releaseLine.innerHTML = 'No installers are published yet. <a href="guide#install">Build from source</a> in a few minutes, or watch the <a href="' + RELEASES + '">releases page</a>.';
        return;
      }
      rel.assets.forEach(function (asset) {
        Object.keys(matchers).forEach(function (id) {
          if (matchers[id].test(asset.name)) {
            var el = document.getElementById(id);
            if (el) { el.href = asset.browser_download_url; el.removeAttribute("aria-disabled"); }
          }
        });
      });
      if (releaseLine) {
        var date = rel.published_at ? new Date(rel.published_at).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "";
        releaseLine.innerHTML = "Latest release: <strong>" + (rel.tag_name || "") + "</strong>" + (date ? " · " + date : "") + ' · <a href="' + (rel.html_url || RELEASES) + '">Release notes</a>';
      }
      if (os && hero) {
        var primary = document.getElementById(primaryFor[os]);
        if (primary && primary.href && primary.href.indexOf("/releases/download/") !== -1) hero.href = primary.href;
      }
    })
    .catch(function () { /* offline or rate-limited: links keep pointing at the releases page */ });
})();
