// Applied before first paint to avoid a flash of the wrong theme.
(function () {
  try {
    var saved = localStorage.getItem("theme");
    var light = saved ? saved === "light" : window.matchMedia("(prefers-color-scheme: light)").matches;
    if (light) document.documentElement.setAttribute("data-theme", "light");
  } catch (e) { /* storage unavailable */ }
  document.documentElement.classList.add("js");
})();
