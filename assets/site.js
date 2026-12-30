(function () {
  var root = document.documentElement;

  // Tema claro/escuro
  var themeBtn = document.querySelector("[data-theme-toggle]");
  function syncTheme() {
    if (!themeBtn) return;
    var label = root.classList.contains("dark") ? "Ativar tema claro" : "Ativar tema escuro";
    themeBtn.setAttribute("aria-label", label);
    themeBtn.setAttribute("title", label);
  }
  if (themeBtn) {
    themeBtn.addEventListener("click", function () {
      var next = root.classList.contains("dark") ? "light" : "dark";
      root.classList.toggle("dark", next === "dark");
      root.style.colorScheme = next;
      try { localStorage.setItem("color-theme", next); } catch (e) {}
      syncTheme();
    });
    syncTheme();
  }

  // Menu no celular
  var menuBtn = document.querySelector("[data-menu-toggle]");
  var links = document.getElementById("site-links");
  if (menuBtn && links) {
    menuBtn.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }

  // Busca: DuckDuckGo com "site:" (o campo hidden "sites" cobre quem está sem JS)
  var form = document.querySelector(".header-search");
  if (form) {
    var input = form.querySelector('input[name="q"]');
    var hidden = form.querySelector('input[name="sites"]');
    form.addEventListener("submit", function (ev) {
      var q = input.value.trim();
      ev.preventDefault();
      if (!q) return input.focus();
      window.location.href = "https://duckduckgo.com/?q=" + encodeURIComponent("site:" + form.dataset.site + " " + q);
    });
    if (hidden) hidden.disabled = false;
    document.addEventListener("keydown", function (ev) {
      if (ev.key !== "/" || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      var t = ev.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      ev.preventDefault();
      input.focus();
    });
  }
})();
