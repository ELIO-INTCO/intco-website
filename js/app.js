/* ============================================================
 * INTCO 产品展示站 - 逻辑（中英双语）
 * 产品数据来自 data/products.js（CATEGORIES / PRODUCTS）
 * 双语规则：字段为 [中文, English] 数组，标量则中英相同
 * 本文件一般无需修改：添加产品只改数据文件即可
 * ============================================================ */
(function () {
  "use strict";

  /* ---------- 语言状态 ---------- */
  var LANG = 1; /* 0 = 中文, 1 = English（默认英文，面向海外访客） */
  try {
    var saved = localStorage.getItem("intco-lang");
    if (saved === "zh") LANG = 0;
    else if (saved === "en") LANG = 1;
  } catch (e) {}

  /* 双语取值：["中文","English"] -> 按当前语言取；标量直接返回 */
  function t(x) {
    if (Array.isArray(x)) return x[LANG] != null ? x[LANG] : x[0];
    return x;
  }

  /* ---------- 静态文案词典 ---------- */
  var STRINGS = {
    htmlLang: ["zh-CN", "en"],
    title: ["INTCO | 轮椅产品展示", "INTCO | Wheelchair Products"],
    metaDesc: [
      "INTCO 轮椅产品展示：手动轮椅、电动轮椅与康复辅具，高清产品图与详细参数，支持图片放大浏览。",
      "INTCO wheelchair products: manual wheelchairs, powered wheelchairs and rehabilitation aids with HD images and detailed specs."
    ],
    brandSub: ["轮椅产品展示", "Wheelchair Products"],
    navAbout: ["关于我们", "About"],
    navContact: ["联系我们", "Contact"],
    heroEyebrow: ["INTCO · 专业康复出行", "INTCO · Professional Mobility"],
    heroTitle: ["让每一次出行<br />更安心、更自由", "Every Journey,<br />Safer & Freer"],
    heroSub: [
      "涵盖钢制、铝合金、轻量折叠、重载加强、儿童与运动等全系列手动轮椅，做工可靠、细节贴心，为使用者提供舒适安稳的出行体验。",
      "A full range of manual wheelchairs — steel, aluminium, lightweight folding, heavy-duty, paediatric and active — built with reliable craftsmanship and thoughtful details."
    ],
    btnProducts: ["浏览产品", "Browse Products"],
    btnContact: ["联系我们", "Contact Us"],
    statCategories: ["产品品类", "Categories"],
    statProducts: ["在展产品", "Products on Show"],
    statHD: ["高清大图", "HD Images"],
    chipAll: ["全部", "All"],
    searchPlaceholder: ["搜索型号 / 名称 / 特性…", "Search model / name / feature…"],
    noResult: ["没有找到匹配的产品，换个关键词试试～", "No matching products found. Try another keyword."],
    productCount: ["款产品", "products"],
    productCountSingular: ["款产品", "product"],
    zoomHint: ["🔍 点击放大", "🔍 Click to zoom"],
    imgAlt: ["产品图", "product image"],
    imgAltLarge: ["产品大图", "large product image"],
    clickZoomAria: ["放大查看", "Zoom view"],
    specJoin: ["：", ": "],
    lbReset: ["重置", "Reset"],
    lbHint: ["滚轮 / 双击缩放 · 拖动查看 · Esc 关闭", "Scroll / double-click to zoom · drag to pan · Esc to close"],
    prevLabel: ["上一张", "Previous"],
    nextLabel: ["下一张", "Next"],
    closeLabel: ["关闭", "Close"],
    zoomOutLabel: ["缩小", "Zoom out"],
    zoomInLabel: ["放大", "Zoom in"],
    aboutTitle: ["关于 INTCO", "About INTCO"],
    aboutText: [
      "INTCO（英科医疗）专注于轮椅、电动轮椅及康复辅具等康复护理产品的研发与制造。产品远销全球多个国家和地区，以稳定的品质与贴心的细节设计，帮助使用者重获行动自由。",
      "INTCO Medical specialises in the R&D and manufacture of wheelchairs, powered wheelchairs and rehabilitation aids. Our products are sold to many countries and regions worldwide, helping users regain freedom of mobility through consistent quality and thoughtful design."
    ],
    point1t: ["品控可靠", "Reliable Quality"],
    point1d: ["规范化生产流程，严格质量检测", "Standardised production with strict QC inspection"],
    point2t: ["系列齐全", "Full Product Range"],
    point2d: ["手动 / 电动 / 康复辅具，满足不同需求", "Manual / powered / rehab aids for every need"],
    point3t: ["服务保障", "Service Support"],
    point3d: ["完善的售后与配件支持体系", "Complete after-sales and spare-parts support"],
    contactTitle: ["联系我们", "Contact Us"],
    contactSub: ["如需产品报价、样品或经销合作，欢迎随时联系", "For quotations, samples or distribution, feel free to reach us any time"],
    ciPhone: ["电话", "Phone"],
    ciEmail: ["邮箱", "Email"],
    ciWeb: ["官网", "Website"],
    footer1: ["© 2026 INTCO · 英科医疗", "© 2026 INTCO Medical"],
    footer2: ["产品图片以实物为准，参数如有变动恕不另行通知", "Product images for reference only; specifications subject to change without notice"],
    langToggle: ["EN", "中"]
  };

  /* ---------- 工具 ---------- */
  var $ = function (s, p) { return (p || document).querySelector(s); };
  var $$ = function (s, p) { return Array.prototype.slice.call((p || document).querySelectorAll(s)); };
  var esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  var clamp = function (v, a, b) { return Math.min(b, Math.max(a, v)); };
  var catById = function (id) {
    return CATEGORIES.filter(function (c) { return c.id === id; })[0] || { id: id, name: id, desc: "" };
  };

  /* ---------- 状态 ---------- */
  var state = { cat: "all", kw: "" };

  function visible(p) {
    if (state.cat !== "all" && p.category !== state.cat) return false;
    if (state.kw) {
      var nameZh = Array.isArray(p.name) ? p.name[0] : p.name;
      var nameEn = Array.isArray(p.name) ? p.name[1] : p.name;
      var tags = (p.tags || []).map(function (x) { return t(x); }).join(" ") + " " + (p.tags || []).map(function (x) { return Array.isArray(x) ? x.join(" ") : x; }).join(" ");
      var hay = [p.model, nameZh, nameEn, p.category, tags].join(" ").toLowerCase();
      if (hay.indexOf(state.kw) === -1) return false;
    }
    return true;
  }

  /* ---------- 占位图（真实图片放入 images/ 后自动替换） ---------- */
  function placeholderSVG(p) {
    var catName = t(catById(p.category).name);
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="900" viewBox="0 0 1200 900">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#f2f7fc"/><stop offset="1" stop-color="#e3edf6"/>' +
      "</linearGradient></defs>" +
      '<rect width="1200" height="900" fill="url(#g)"/>' +
      '<text x="64" y="92" font-family="Arial, Microsoft YaHei, sans-serif" font-size="30" fill="#8fa8c0" letter-spacing="6">INTCO</text>' +
      '<g transform="translate(600,400)" stroke="#a9c0d6" stroke-width="13" fill="none" stroke-linecap="round">' +
      '<circle cx="-150" cy="80" r="118"/>' +
      '<g stroke-width="5" opacity=".5">' +
      '<line x1="-150" y1="80" x2="-50" y2="80"/><line x1="-150" y1="80" x2="-150" y2="180"/>' +
      '<line x1="-150" y1="80" x2="-50" y2="180"/><line x1="-150" y1="80" x2="-250" y2="180"/>' +
      '<line x1="-150" y1="80" x2="-250" y2="80"/><line x1="-150" y1="80" x2="-150" y2="-20"/>' +
      '<line x1="-150" y1="80" x2="-250" y2="-20"/><line x1="-150" y1="80" x2="-50" y2="-20"/>' +
      "</g>" +
      '<circle cx="-150" cy="80" r="15" fill="#a9c0d6" stroke="none"/>' +
      '<path d="M-180,-215 L-180,-75"/><path d="M-180,-215 L-206,-228"/>' +
      '<path d="M-180,-75 L-15,-75"/><path d="M-160,-75 L-150,70"/>' +
      '<path d="M-15,-75 L60,132"/>' +
      '<path d="M38,120 L115,120"/><path d="M98,120 L98,158"/>' +
      '<path d="M-150,-120 L-45,-120"/><path d="M-150,-120 L-150,-75"/><path d="M-45,-120 L-45,-75"/>' +
      '<circle cx="60" cy="165" r="33"/>' +
      "</g>" +
      '<text x="600" y="665" text-anchor="middle" font-family="Arial, Microsoft YaHei, sans-serif" font-size="56" font-weight="700" fill="#33506c">' + esc(p.model) + "</text>" +
      '<text x="600" y="720" text-anchor="middle" font-family="Arial, Microsoft YaHei, sans-serif" font-size="30" fill="#5e7893">' + esc(t(p.name)) + " \u00b7 " + esc(catName) + "</text>" +
      '<rect x="480" y="765" width="240" height="52" rx="26" fill="#d8e7f4"/>' +
      '<text x="600" y="800" text-anchor="middle" font-family="Arial, Microsoft YaHei, sans-serif" font-size="25" fill="#4a6880">' + (LANG ? "Image coming soon" : "\u4ea7\u54c1\u56fe\u5f85\u66f4\u65b0") + "</text>" +
      "</svg>";
    return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  }

  /* ---------- 静态文案应用（data-i18n 元素 + 文档级属性） ---------- */
  function applyStatic() {
    $$("[data-i18n]").forEach(function (el) {
      var key = el.getAttribute("data-i18n");
      if (STRINGS[key] != null) el.innerHTML = STRINGS[key][LANG];
    });
    $$("[data-i18n-ph]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-ph");
      if (STRINGS[key] != null) el.setAttribute("placeholder", STRINGS[key][LANG]);
    });
    $$("[data-i18n-aria]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-aria");
      if (STRINGS[key] != null) el.setAttribute("aria-label", STRINGS[key][LANG]);
    });
    $$("[data-i18n-title]").forEach(function (el) {
      var key = el.getAttribute("data-i18n-title");
      if (STRINGS[key] != null) el.setAttribute("title", STRINGS[key][LANG]);
    });
    document.documentElement.lang = STRINGS.htmlLang[LANG];
    document.title = STRINGS.title[LANG];
    var md = $('meta[name="description"]');
    if (md) md.setAttribute("content", STRINGS.metaDesc[LANG]);
    var ot = $('meta[property="og:title"]');
    if (ot) ot.setAttribute("content", STRINGS.title[LANG]);
    var od = $('meta[property="og:description"]');
    if (od) od.setAttribute("content", STRINGS.metaDesc[LANG]);
    var btn = $("#lang-toggle");
    if (btn) btn.textContent = STRINGS.langToggle[LANG];
  }

  /* ---------- 渲染：导航 / 筛选 / 统计 ---------- */
  function renderNav() {
    var nav = $("#main-nav");
    var links = CATEGORIES.map(function (c) {
      return '<a href="#category-' + esc(c.id) + '">' + esc(t(c.name)) + "</a>";
    }).join("");
    nav.innerHTML = links +
      '<a href="#about">' + esc(STRINGS.navAbout[LANG]) + "</a>" +
      '<a href="#contact">' + esc(STRINGS.navContact[LANG]) + "</a>";
  }

  function renderChips() {
    var row = $("#chip-row");
    var html = '<button class="chip active" data-cat="all">' + esc(STRINGS.chipAll[LANG]) + "</button>";
    CATEGORIES.forEach(function (c) {
      html += '<button class="chip" data-cat="' + esc(c.id) + '">' + esc(t(c.name)) + "</button>";
    });
    row.innerHTML = html;
  }

  function renderStats() {
    $("#hero-stats").innerHTML =
      "<div><b>" + CATEGORIES.length + "</b><span>" + esc(STRINGS.statCategories[LANG]) + "</span></div>" +
      "<div><b>" + PRODUCTS.length + "</b><span>" + esc(STRINGS.statProducts[LANG]) + "</span></div>" +
      "<div><b>HD</b><span>" + esc(STRINGS.statHD[LANG]) + "</span></div>";
  }

  /* ---------- 渲染：产品栏目与卡片 ---------- */
  function productCard(p) {
    var specs = (p.specs || []).slice(0, 4).map(function (s) {
      return '<div class="spec"><span class="spec-k">' + esc(t(s[0])) + '</span><span class="spec-v" title="' + esc(t(s[1])) + '">' + esc(t(s[1])) + "</span></div>";
    }).join("");
    var tags = (p.tags || []).map(function (x) {
      return '<span class="tag">' + esc(t(x)) + "</span>";
    }).join("");
    var name = t(p.name);
    return (
      '<article class="card" data-id="' + esc(p.id) + '">' +
      '<div class="card-media" data-lb="' + esc(p.id) + '" role="button" tabindex="0" aria-label="' + esc(STRINGS.clickZoomAria[LANG]) + " " + esc(p.model) + " " + esc(name) + '">' +
      '<img src="' + esc(p.image) + '" alt="' + esc(p.model) + " " + esc(name) + " " + esc(STRINGS.imgAlt[LANG]) + '" loading="lazy" />' +
      '<span class="zoom-hint">' + esc(STRINGS.zoomHint[LANG]) + "</span>" +
      "</div>" +
      '<div class="card-body">' +
      '<div class="card-title-row"><span class="model-chip">' + esc(p.model) + "</span><h3>" + esc(name) + "</h3></div>" +
      '<div class="tag-row">' + tags + "</div>" +
      '<div class="spec-grid">' + specs + "</div>" +
      "</div></article>"
    );
  }

  function countLabel(n) {
    return n + " " + (LANG ? (n === 1 ? STRINGS.productCountSingular[1] : STRINGS.productCount[1]) : STRINGS.productCount[0]);
  }

  function renderSections() {
    var wrap = $("#product-sections");
    wrap.innerHTML = CATEGORIES.map(function (c) {
      var list = PRODUCTS.filter(function (p) { return p.category === c.id; });
      return (
        '<section class="category" id="category-' + esc(c.id) + '" data-cat="' + esc(c.id) + '" data-reveal>' +
        '<div class="cat-head"><div><h2>' + esc(t(c.name)) + "</h2><p>" + esc(t(c.desc)) + "</p></div>" +
        '<span class="cat-count">' + countLabel(list.length) + "</span></div>" +
        '<div class="grid">' + list.map(productCard).join("") + "</div>" +
        "</section>"
      );
    }).join("");
  }

  /* ---------- 滚动渐入过渡（Apple 风格 reveal） ---------- */
  function initReveal() {
    var els = $$("[data-reveal]");
    if (!("IntersectionObserver" in window)) {
      els.forEach(function (el) { el.classList.add("in-view"); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in-view");
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -4% 0px", threshold: 0 });
    els.forEach(function (el) {
      if (!el.classList.contains("in-view")) io.observe(el);
    });
  }

  function applyFilter() {
    $$(".category").forEach(function (sec) {
      var catOn = state.cat === "all" || state.cat === sec.dataset.cat;
      var shown = 0;
      $$(".card", sec).forEach(function (card) {
        var p = PRODUCTS.filter(function (x) { return x.id === card.dataset.id; })[0];
        var on = catOn && visible(p);
        card.classList.toggle("hidden", !on);
        if (on) shown++;
      });
      sec.classList.toggle("hidden", shown === 0);
      var cnt = $(".cat-count", sec);
      if (cnt) cnt.textContent = countLabel(shown);
    });
    var any = $(".category:not(.hidden)");
    $("#no-result").classList.toggle("hidden", !!any);
  }

  /* ---------- 图片加载失败时使用占位图 ---------- */
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (img && img.tagName === "IMG" && img.closest(".card-media") && !img.dataset.fallback) {
      var card = img.closest(".card");
      var p = PRODUCTS.filter(function (x) { return x.id === card.dataset.id; })[0];
      if (p) {
        img.dataset.fallback = "1";
        img.src = placeholderSVG(p);
      }
    }
  }, true);

  /* ---------- 灯箱（放大浏览） ---------- */
  var lb = {
    open: false, list: [], idx: 0,
    scale: 1, tx: 0, ty: 0,
    pointers: new Map(), pinchDist: 0
  };
  var box = $("#lightbox"), stage = $("#lb-stage"), img = $("#lb-img");

  function applyT() {
    img.style.transform = "translate(" + lb.tx + "px," + lb.ty + "px) scale(" + lb.scale + ")";
    $("#lb-zoom-level").textContent = Math.round(lb.scale * 100) + "%";
  }
  function resetT() { lb.scale = 1; lb.tx = 0; lb.ty = 0; applyT(); }
  function stageCenter() {
    var r = stage.getBoundingClientRect();
    return [r.width / 2, r.height / 2];
  }
  function zoomAt(cx, cy, factor) {
    var ns = clamp(lb.scale * factor, 1, 6);
    var k = ns / lb.scale;
    lb.tx = cx - (cx - lb.tx) * k;
    lb.ty = cy - (cy - lb.ty) * k;
    lb.scale = ns;
    applyT();
  }

  function show(i) {
    lb.idx = (i + lb.list.length) % lb.list.length;
    var p = lb.list[lb.idx];
    resetT();
    img.onerror = function () {
      img.onerror = null;
      img.src = placeholderSVG(p);
    };
    img.src = p.image;
    img.alt = p.model + " " + t(p.name) + " " + STRINGS.imgAltLarge[LANG];
    $("#lb-title").textContent = p.model + " · " + t(p.name);
    var specs = (p.specs || []).map(function (s) {
      return "<span>" + esc(t(s[0])) + "<b>" + esc(STRINGS.specJoin[LANG]) + esc(t(s[1])) + "</b></span>";
    }).join("");
    $("#lb-caption").innerHTML = specs;
    $("#lb-count").textContent = lb.idx + 1 + " / " + lb.list.length;
  }

  function openLb(pid) {
    lb.list = PRODUCTS.filter(visible);
    var i = lb.list.map(function (x) { return x.id; }).indexOf(pid);
    if (i < 0) {
      var p = PRODUCTS.filter(function (x) { return x.id === pid; })[0];
      if (!p) return;
      lb.list = [p];
      i = 0;
    }
    show(i);
    lb.open = true;
    box.classList.add("show");
    document.body.classList.add("no-scroll");
  }
  function closeLb() {
    lb.open = false;
    box.classList.remove("show");
    document.body.classList.remove("no-scroll");
  }

  /* 打开灯箱（点击卡片图片） */
  document.addEventListener("click", function (e) {
    var media = e.target.closest(".card-media");
    if (media) { openLb(media.dataset.lb); return; }
  });
  document.addEventListener("keydown", function (e) {
    var media = document.activeElement;
    if (media && media.classList && media.classList.contains("card-media") && e.key === "Enter") {
      openLb(media.dataset.lb);
    }
  });

  /* 灯箱按钮 */
  $("#lb-close").addEventListener("click", closeLb);
  $("#lb-prev").addEventListener("click", function () { show(lb.idx - 1); });
  $("#lb-next").addEventListener("click", function () { show(lb.idx + 1); });
  $("#lb-zoom-in").addEventListener("click", function () {
    var c = stageCenter(); zoomAt(c[0], c[1], 1.25);
  });
  $("#lb-zoom-out").addEventListener("click", function () {
    var c = stageCenter(); zoomAt(c[0], c[1], 1 / 1.25);
  });
  $("#lb-reset").addEventListener("click", resetT);

  /* 键盘快捷键 */
  document.addEventListener("keydown", function (e) {
    if (!lb.open) return;
    if (e.key === "Escape") closeLb();
    else if (e.key === "ArrowRight") show(lb.idx + 1);
    else if (e.key === "ArrowLeft") show(lb.idx - 1);
    else if (e.key === "+" || e.key === "=") { var c = stageCenter(); zoomAt(c[0], c[1], 1.25); }
    else if (e.key === "-") { var c2 = stageCenter(); zoomAt(c2[0], c2[1], 1 / 1.25); }
    else if (e.key === "0") resetT();
  });

  /* 滚轮缩放 */
  stage.addEventListener("wheel", function (e) {
    e.preventDefault();
    var f = e.deltaY < 0 ? 1.15 : 1 / 1.15;
    var r = stage.getBoundingClientRect();
    zoomAt(e.clientX - r.left, e.clientY - r.top, f);
  }, { passive: false });

  /* 双击缩放 */
  stage.addEventListener("dblclick", function (e) {
    var r = stage.getBoundingClientRect();
    if (lb.scale > 1.01) resetT();
    else zoomAt(e.clientX - r.left, e.clientY - r.top, 2.5);
  });

  /* 拖动平移 + 双指捏合（触屏） */
  stage.addEventListener("pointerdown", function (e) {
    stage.setPointerCapture(e.pointerId);
    lb.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (lb.pointers.size === 2) {
      var pts = Array.from(lb.pointers.values());
      lb.pinchDist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    }
  });
  stage.addEventListener("pointermove", function (e) {
    if (!lb.pointers.has(e.pointerId)) return;
    var prev = lb.pointers.get(e.pointerId);
    var dx = e.clientX - prev.x, dy = e.clientY - prev.y;
    lb.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (lb.pointers.size === 1) {
      lb.tx += dx; lb.ty += dy; applyT();
    } else if (lb.pointers.size === 2) {
      var pts = Array.from(lb.pointers.values());
      var d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      if (lb.pinchDist > 0) {
        var c = stageCenter();
        zoomAt(c[0], c[1], d / lb.pinchDist);
      }
      lb.pinchDist = d;
    }
  });
  function endPointer(e) {
    lb.pointers.delete(e.pointerId);
    lb.pinchDist = 0;
  }
  stage.addEventListener("pointerup", endPointer);
  stage.addEventListener("pointercancel", endPointer);

  /* 点击图片以外的暗色区域关闭 */
  stage.addEventListener("click", function (e) {
    if (e.target === stage) closeLb();
  });

  /* ---------- 搜索 ---------- */
  var searchTimer = null;
  $("#search-input").addEventListener("input", function (e) {
    var v = e.target.value.trim().toLowerCase();
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () {
      state.kw = v;
      applyFilter();
    }, 120);
  });

  /* ---------- 移动端菜单 ---------- */
  $("#nav-toggle").addEventListener("click", function () {
    $("#site-header").classList.toggle("nav-open");
  });
  $$(".main-nav").forEach(function (nav) {
    nav.addEventListener("click", function () {
      $("#site-header").classList.remove("nav-open");
    });
  });

  /* ---------- 语言切换 ---------- */
  function setLang(l) {
    LANG = l;
    try { localStorage.setItem("intco-lang", LANG ? "en" : "zh"); } catch (e) {}
    applyStatic();
    renderNav();
    renderChips();
    renderStats();
    renderSections();
    applyFilter();
    initReveal();
  }
  $("#lang-toggle").addEventListener("click", function () {
    setLang(LANG ? 0 : 1);
  });

  /* chips 事件：#chip-row 元素本身不变（仅替换内部按钮），委托绑定一次即可 */
  function bindChips() {
    var row = $("#chip-row");
    row.addEventListener("click", function (e) {
      var b = e.target.closest(".chip");
      if (!b) return;
      state.cat = b.dataset.cat;
      $$(".chip", row).forEach(function (c) { c.classList.toggle("active", c === b); });
      applyFilter();
      var first = $(".category:not(.hidden)");
      if (first) first.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  /* ---------- 初始化 ---------- */
  applyStatic();
  renderNav();
  renderChips();
  renderStats();
  renderSections();
  applyFilter();
  bindChips();
  initReveal();
})();
