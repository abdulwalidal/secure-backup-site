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

  if (!releaseLine) return;

  function showInstallGuide(message) {
    var guide = document.createElement("a");
    guide.href = "/securebackup/guide#build";
    guide.textContent = "Build from source";
    releaseLine.replaceChildren(message + " ", guide);
  }

  fetch("https://api.github.com/repos/" + REPO + "/releases/latest", { headers: { Accept: "application/vnd.github+json" } })
    .then(function (response) {
      if (response.status === 404) return null;
      if (!response.ok) throw new Error("Release lookup unavailable");
      return response.json();
    })
    .then(function (release) {
      if (!release || !release.assets.length) {
        showInstallGuide("No installers have been published yet.");
        return;
      }
      release.assets.forEach(function (asset) {
        Object.keys(matchers).forEach(function (id) {
          if (!matchers[id].test(asset.name)) return;
          var link = document.getElementById(id);
          if (!link) return;
          link.href = asset.browser_download_url;
          link.hidden = false;
          var alternatives = link.closest(".alt-links");
          if (alternatives) alternatives.hidden = false;
        });
      });
      var notes = document.createElement("a");
      notes.href = release.html_url;
      notes.textContent = "Release notes";
      releaseLine.replaceChildren("Latest release " + release.tag_name + " · ", notes);
      var primary = os && document.getElementById(primaryFor[os]);
      if (primary && !primary.hidden && hero && heroLabel) {
        hero.href = primary.href;
        heroLabel.textContent = "Download for " + osNames[os];
      }
    })
    .catch(function () { showInstallGuide("Installer availability could not be checked."); });
})();
