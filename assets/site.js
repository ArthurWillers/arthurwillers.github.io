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

  // Painel de busca no celular
  var searchToggle = document.querySelector("[data-search-toggle]");
  var mobileSearch = document.getElementById("mobile-search");
  var siteHeader = document.querySelector(".site-header");
  if (searchToggle && mobileSearch) {
    var setMobileSearch = function (open) {
      mobileSearch.hidden = !open;
      searchToggle.setAttribute("aria-expanded", open ? "true" : "false");
      if (open) {
        var mobInput = mobileSearch.querySelector('input[name="q"]');
        if (mobInput) mobInput.focus();
      }
    };
    searchToggle.addEventListener("click", function () {
      setMobileSearch(mobileSearch.hidden);
    });
    document.addEventListener("click", function (ev) {
      if (!mobileSearch.hidden && siteHeader && !siteHeader.contains(ev.target)) {
        setMobileSearch(false);
      }
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && !mobileSearch.hidden) {
        setMobileSearch(false);
        searchToggle.focus();
      }
    });
  }

  function normalizeText(s) {
    return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  // Busca 100% local no cabeçalho (desktop e menu mobile) consumindo /search-index.json
  var searchForms = document.querySelectorAll("[data-local-search]");
  if (searchForms.length) {
    var sharedIndex = null;
    var indexCallbacks = [];
    var indexLoading = false;

    function ensureIndex(cb) {
      if (sharedIndex) { cb(); return; }
      indexCallbacks.push(cb);
      if (indexLoading) return;
      indexLoading = true;
      fetch("/search-index.json")
        .then(function (r) { return r.ok ? r.json() : []; })
        .then(function (data) {
          sharedIndex = Array.isArray(data) ? data : [];
          for (var c = 0; c < indexCallbacks.length; c++) indexCallbacks[c]();
          indexCallbacks = [];
        })
        .catch(function () { sharedIndex = []; });
    }

    for (var sf = 0; sf < searchForms.length; sf++) {
      (function (form) {
        var input = form.querySelector('input[name="q"]');
        var list = form.querySelector(".search-dropdown");
        var activeIdx = -1;

        function closeList() {
          if (!list) return;
          list.hidden = true;
          activeIdx = -1;
          input.setAttribute("aria-expanded", "false");
        }

        function syncSelection() {
          if (!list) return;
          var items = list.querySelectorAll("li[role='option']");
          for (var i = 0; i < items.length; i++) {
            var on = i === activeIdx;
            items[i].classList.toggle("is-selected", on);
            items[i].setAttribute("aria-selected", on ? "true" : "false");
          }
        }

        function renderResults() {
          if (!list || !sharedIndex) return;
          var q = normalizeText(input.value.trim());
          if (!q) { closeList(); return; }
          var matches = [];
          for (var i = 0; i < sharedIndex.length; i++) {
            var item = sharedIndex[i];
            var hay = normalizeText([item.title, item.description, item.kind, item.date, (item.tags || []).join(" ")].join(" "));
            if (hay.indexOf(q) !== -1) matches.push(item);
            if (matches.length >= 8) break;
          }
          list.innerHTML = "";
          activeIdx = -1;
          if (!matches.length) {
            var empty = document.createElement("li");
            empty.className = "search-dropdown__empty";
            empty.textContent = "Nenhum resultado para \"" + input.value.trim() + "\".";
            list.appendChild(empty);
          } else {
            for (var j = 0; j < matches.length; j++) {
              var m = matches[j];
              var li = document.createElement("li");
              li.setAttribute("role", "option");
              li.setAttribute("aria-selected", "false");
              var a = document.createElement("a");
              a.href = m.route;
              var meta = document.createElement("span");
              meta.className = "search-dropdown__meta";
              meta.textContent = m.date ? (m.kind + " · " + m.date) : m.kind;
              var title = document.createElement("span");
              title.className = "search-dropdown__title";
              title.textContent = m.title;
              a.appendChild(meta);
              a.appendChild(title);
              li.appendChild(a);
              list.appendChild(li);
            }
          }
          list.hidden = false;
          input.setAttribute("aria-expanded", "true");
        }

        input.addEventListener("focus", function () { ensureIndex(renderResults); });
        input.addEventListener("input", function () { ensureIndex(renderResults); });
        input.addEventListener("keydown", function (ev) {
          if (!list || list.hidden) return;
          var items = list.querySelectorAll("li[role='option']");
          if (ev.key === "ArrowDown" && items.length) {
            ev.preventDefault();
            activeIdx = (activeIdx + 1) % items.length;
            syncSelection();
          } else if (ev.key === "ArrowUp" && items.length) {
            ev.preventDefault();
            activeIdx = (activeIdx - 1 + items.length) % items.length;
            syncSelection();
          } else if (ev.key === "Escape") {
            ev.preventDefault();
            closeList();
            input.blur();
          } else if (ev.key === "Enter" && activeIdx >= 0 && items[activeIdx]) {
            ev.preventDefault();
            var link = items[activeIdx].querySelector("a");
            if (link) window.location.href = link.href;
          }
        });

        form.addEventListener("submit", function (ev) {
          var q = input.value.trim();
          if (!q) { ev.preventDefault(); input.focus(); return; }
          if (activeIdx >= 0 && list) {
            var sel = list.querySelectorAll("li[role='option']")[activeIdx];
            var a = sel && sel.querySelector("a");
            if (a) { ev.preventDefault(); window.location.href = a.href; }
          }
        });

        document.addEventListener("click", function (ev) {
          if (!form.contains(ev.target)) closeList();
        });
      })(searchForms[sf]);
    }

    document.addEventListener("keydown", function (ev) {
      if (ev.key !== "/" || ev.metaKey || ev.ctrlKey || ev.altKey) return;
      var t = ev.target;
      if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
      for (var k = 0; k < searchForms.length; k++) {
        var inp = searchForms[k].querySelector('input[name="q"]');
        if (inp && inp.offsetParent !== null) {
          ev.preventDefault();
          inp.focus();
          ensureIndex(function () {});
          break;
        }
      }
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

  // Helper de cópia com feedback visual sem layout shift (fallback síncrono se Clipboard API falhar)
  function fallbackCopy(text, onDone) {
    var ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try {
      if (document.execCommand("copy") && onDone) onDone();
    } catch (e) {}
    document.body.removeChild(ta);
  }

  function writeClipboard(text, onDone) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(onDone, function () {
        fallbackCopy(text, onDone);
      });
      return;
    }
    fallbackCopy(text, onDone);
  }

  function flashCopied(btn, idleLabel) {
    var lbl = btn.querySelector(".copy-btn__label");
    if (lbl) lbl.textContent = "Copiado";
    btn.classList.add("is-copied");
    if (window.triggerIcon) {
      window.triggerIcon(btn.querySelector(".copy-btn__icon--done"));
    }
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

  // Gemini TL;DR: copia o prompt antes de abrir o app/site (Gemini ignora ?q= na URL)
  var aiCopyLinks = document.querySelectorAll("[data-ai-copy-prompt]");
  for (var a = 0; a < aiCopyLinks.length; a++) {
    aiCopyLinks[a].addEventListener("click", function () {
      var link = this;
      var prompt = link.getAttribute("data-ai-copy-prompt");
      if (!prompt) return;
      var box = link.closest("[data-tldr-box]");
      var status = box && box.querySelector("[data-tldr-status]");
      var defaultText = status && (status.getAttribute("data-default-text") || status.textContent);
      if (status && !status.getAttribute("data-default-text")) {
        status.setAttribute("data-default-text", defaultText);
      }
      writeClipboard(prompt, function () {
        link.classList.add("is-copied");
        if (status) {
          status.textContent = "Prompt copiado — cole no Gemini.";
          status.classList.add("is-copied");
        }
        window.clearTimeout(link._t);
        link._t = window.setTimeout(function () {
          link.classList.remove("is-copied");
          if (status && defaultText) {
            status.textContent = defaultText;
            status.classList.remove("is-copied");
          }
        }, 4500);
      });
    });
  }

  // Filtro instantâneo nas listagens (/arquivo/ e /projetos/; também lê ?q= da URL)
  var filterInput = document.querySelector("[data-list-filter]");
  if (filterInput) {
    var listRoot = document.querySelector("[data-filter-list]");
    var statusEl = document.querySelector("[data-filter-status]");
    var emptyEl = document.querySelector("[data-filter-empty]");
    var applyFilter = function () {
      if (!listRoot) return;
      var q = normalizeText(filterInput.value.trim());
      var months = listRoot.querySelectorAll(".index-month");
      var shown = 0;
      if (months.length) {
        for (var m = 0; m < months.length; m++) {
          var rows = months[m].querySelectorAll(".index-row");
          var monthShown = 0;
          for (var r = 0; r < rows.length; r++) {
            var hay = normalizeText(rows[r].getAttribute("data-search"));
            var ok = !q || hay.indexOf(q) !== -1;
            rows[r].hidden = !ok;
            if (ok) { shown++; monthShown++; }
          }
          months[m].hidden = monthShown === 0;
        }
      } else {
        var directRows = listRoot.querySelectorAll(".index-row");
        for (var d = 0; d < directRows.length; d++) {
          var dHay = normalizeText(directRows[d].getAttribute("data-search"));
          var dOk = !q || dHay.indexOf(q) !== -1;
          directRows[d].hidden = !dOk;
          if (dOk) shown++;
        }
      }
      if (emptyEl) emptyEl.hidden = shown > 0;
      if (statusEl) statusEl.textContent = q ? (shown + (shown === 1 ? " resultado" : " resultados")) : "";
    };
    filterInput.addEventListener("input", applyFilter);
    try {
      var initialQ = new URLSearchParams(window.location.search).get("q");
      if (initialQ) { filterInput.value = initialQ; applyFilter(); }
    } catch (e) {}
  }

  // Progresso de leitura e voltar ao topo (posts longos)
  var progressBar = document.querySelector("[data-read-progress]");
  var topBtns = document.querySelectorAll("[data-back-to-top], [data-back-to-top-inline]");
  if (progressBar || topBtns.length) {
    var onScroll = function () {
      var doc = document.documentElement;
      var max = doc.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (progressBar) progressBar.style.transform = "scaleX(" + ratio.toFixed(4) + ")";
      var hideTop = window.scrollY <= 320;
      for (var i = 0; i < topBtns.length; i++) topBtns[i].hidden = hideTop;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    for (var tb = 0; tb < topBtns.length; tb++) {
      topBtns[tb].addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      });
    }
  }

  // Destaque de seção ativa no TOC lateral
  var tocLinks = document.querySelectorAll("[data-toc-link]");
  if (tocLinks.length && "IntersectionObserver" in window) {
    var byId = {};
    for (var t = 0; t < tocLinks.length; t++) byId[tocLinks[t].getAttribute("data-toc-link")] = tocLinks[t];
    var setActive = function (id) {
      for (var k = 0; k < tocLinks.length; k++) tocLinks[k].classList.toggle("is-active", tocLinks[k].getAttribute("data-toc-link") === id);
    };
    var io = new IntersectionObserver(function (entries) {
      for (var e = 0; e < entries.length; e++) {
        if (entries[e].isIntersecting) { setActive(entries[e].target.id); break; }
      }
    }, { rootMargin: "-15% 0px -70% 0px" });
    Object.keys(byId).forEach(function (id) {
      var h = document.getElementById(id);
      if (h) io.observe(h);
    });
  }

  // Toggle Lista | Grade padronizado (Projetos e Blog)
  var viewSections = document.querySelectorAll("[data-view-section]");
  for (var vs = 0; vs < viewSections.length; vs++) {
    (function (section) {
      var key = section.getAttribute("data-view-key") || "posts-view";
      var btns = section.querySelectorAll("[data-view-btn]");
      if (!btns.length) return;
      var applyView = function (v) {
        var mode = v === "grid" ? "grid" : "list";
        section.setAttribute("data-view-section", mode);
        for (var b = 0; b < btns.length; b++) {
          btns[b].setAttribute("aria-pressed", btns[b].getAttribute("data-view-btn") === mode ? "true" : "false");
        }
      };
      try { applyView(localStorage.getItem(key) || "list"); } catch (e) {}
      for (var b = 0; b < btns.length; b++) {
        btns[b].addEventListener("click", function () {
          var mode = this.getAttribute("data-view-btn");
          applyView(mode);
          try { localStorage.setItem(key, mode); } catch (e) {}
        });
      }
    })(viewSections[vs]);
  }
})();
