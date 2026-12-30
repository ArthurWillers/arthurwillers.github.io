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

  // Carrossel de fotos nativo (:::carousel)
  var carousels = document.querySelectorAll("[data-carousel]");
  for (var i = 0; i < carousels.length; i++) {
    (function (el) {
      var slides = el.querySelectorAll("[data-slide]");
      if (slides.length < 2) return;
      var controls = el.querySelector(".photo-carousel__controls");
      var prev = el.querySelector("[data-carousel-prev]");
      var next = el.querySelector("[data-carousel-next]");
      var counter = el.querySelector("[data-carousel-counter]");
      var index = 0;

      function show(n) {
        index = (n + slides.length) % slides.length;
        for (var j = 0; j < slides.length; j++) {
          slides[j].classList.toggle("is-active", j === index);
        }
        if (counter) counter.textContent = (index + 1) + " / " + slides.length;
      }

      el.setAttribute("data-carousel-ready", "1");
      if (controls) controls.hidden = false;
      show(0);

      if (prev) prev.addEventListener("click", function () { show(index - 1); });
      if (next) next.addEventListener("click", function () { show(index + 1); });

      el.addEventListener("keydown", function (ev) {
        if (ev.key === "ArrowLeft") { ev.preventDefault(); show(index - 1); }
        else if (ev.key === "ArrowRight") { ev.preventDefault(); show(index + 1); }
      });

      var startX = null;
      el.addEventListener("touchstart", function (ev) {
        if (ev.touches.length === 1) startX = ev.touches[0].clientX;
      }, { passive: true });
      el.addEventListener("touchend", function (ev) {
        if (startX === null || !ev.changedTouches.length) return;
        var dx = ev.changedTouches[0].clientX - startX;
        startX = null;
        if (Math.abs(dx) > 40) show(index + (dx < 0 ? 1 : -1));
      }, { passive: true });
    })(carousels[i]);
  }

  // Helper de cópia com feedback visual sem layout shift
  function writeClipboard(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone).catch(function () {});
      return;
    }
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); onDone(); } catch (e) {}
    document.body.removeChild(ta);
  }

  function flashCopied(btn, idleLabel) {
    var lbl = btn.querySelector(".copy-btn__label");
    if (lbl) lbl.textContent = "Copiado";
    btn.classList.add("is-copied");
    window.clearTimeout(btn._t);
    btn._t = window.setTimeout(function () {
      if (lbl) lbl.textContent = idleLabel;
      btn.classList.remove("is-copied");
    }, 1800);
  }

  // Copiar bloco de código
  var copyBtns = document.querySelectorAll("[data-copy-code]");
  for (var c = 0; c < copyBtns.length; c++) {
    copyBtns[c].addEventListener("click", function () {
      var btn = this;
      var block = btn.closest(".code-block");
      var code = block && block.querySelector("pre code");
      if (!code) return;
      writeClipboard(code.textContent || "", function () { flashCopied(btn, "Copiar"); });
    });
  }

  // Copiar Markdown inteiro da página
  var mdBtns = document.querySelectorAll("[data-copy-md]");
  for (var m = 0; m < mdBtns.length; m++) {
    mdBtns[m].addEventListener("click", function () {
      var btn = this;
      var url = btn.getAttribute("data-copy-md");
      if (!url) return;
      fetch(url)
        .then(function (r) { return r.ok ? r.text() : Promise.reject(); })
        .then(function (md) { writeClipboard(md, function () { flashCopied(btn, "Copiar Markdown"); }); })
        .catch(function () {});
    });
  }

  // Filtro instantâneo no /arquivo/
  var filterInput = document.querySelector("[data-archive-filter]");
  if (filterInput) {
    var listRoot = document.querySelector("[data-archive-list]");
    var statusEl = document.querySelector("[data-archive-status]");
    var emptyEl = document.querySelector("[data-archive-empty]");
    var norm = function (s) {
      return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    };
    filterInput.addEventListener("input", function () {
      if (!listRoot) return;
      var q = norm(filterInput.value.trim());
      var months = listRoot.querySelectorAll(".index-month");
      var shown = 0;
      for (var m = 0; m < months.length; m++) {
        var rows = months[m].querySelectorAll(".index-row");
        var monthShown = 0;
        for (var r = 0; r < rows.length; r++) {
          var hay = norm(rows[r].getAttribute("data-search"));
          var ok = !q || hay.indexOf(q) !== -1;
          rows[r].hidden = !ok;
          if (ok) { shown++; monthShown++; }
        }
        months[m].hidden = monthShown === 0;
      }
      if (emptyEl) emptyEl.hidden = shown > 0;
      if (statusEl) statusEl.textContent = q ? (shown + (shown === 1 ? " resultado" : " resultados")) : "";
    });
  }

  // Progresso de leitura e voltar ao topo (posts longos)
  var progressBar = document.querySelector("[data-read-progress]");
  var topBtn = document.querySelector("[data-back-to-top]");
  if (progressBar || topBtn) {
    var onScroll = function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progressBar) progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      if (topBtn) topBtn.hidden = window.scrollY < 400;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    if (topBtn) {
      topBtn.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      });
    }
  }
})();
