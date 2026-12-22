(function () {
  "use strict";
  var C = window.BLERDENT;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var lang = "sq";

  /* ---------- Gjuha: teksti shqip është në HTML, anglishtja te data-en ---------- */
  var texts = $$("[data-en]").map(function (el) { return { el: el, sq: el.innerHTML, en: el.getAttribute("data-en"), it: it(el.getAttribute("data-en")) }; });
  var alts = $$("[data-en-alt]").map(function (el) { return { el: el, sq: el.alt, en: el.getAttribute("data-en-alt"), it: it(el.getAttribute("data-en-alt")) }; });
  var T = {
    sq: { open: "Hapur tani, deri në orën ", opensToday: "Mbyllur tani. Hapemi sot në ", opensTom: "Mbyllur tani. Hapemi nesër në ", opensDay: "Mbyllur tani. Hapemi ",
      at: " në ", days: ["të dielën", "të hënën", "të martën", "të mërkurën", "të enjten", "të premten", "të shtunën"],
      needReason: "Zgjidhni një arsye që të dimë si t’ju presim.", needName: "Shkruani emrin tuaj.", closed: "Atë ditë klinika është e mbyllur. Zgjidhni një ditë tjetër.", past: "Zgjidhni një datë nga sot e tutje." },
    en: { open: "Open now, until ", opensToday: "Closed now. Opens today at ", opensTom: "Closed now. Opens tomorrow at ", opensDay: "Closed now. Opens ",
      at: " at ", days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      needReason: "Choose a reason so we know how to prepare.", needName: "Enter your name.", closed: "The clinic is closed that day. Choose another day.", past: "Choose today or a later date." },
    it: { open: "Aperto ora, fino alle ", opensToday: "Chiuso ora. Apre oggi alle ", opensTom: "Chiuso ora. Apre domani alle ", opensDay: "Chiuso ora. Apre ",
      at: " alle ", days: ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"],
      needReason: "Scelga un motivo, così sappiamo come prepararci.", needName: "Scriva il suo nome.", closed: "Quel giorno la clinica è chiusa. Scelga un altro giorno.", past: "Scelga la data di oggi o una successiva." }
  };
  function it(en) { return window.IT[en] || en; }   // përkthimet janë te js/it.js
  function firstLang() {   // ?lang=it në link hap faqen direkt në italisht
    var q = (location.search.match(/[?&]lang=(sq|it|en)\b/) || [])[1], s = store();
    return q || (s === "en" || s === "it" ? s : "sq");
  }
  function store(v) { try { if (v) { localStorage.setItem("blerdent-lang", v); } return localStorage.getItem("blerdent-lang"); } catch (e) { return null; } }
  function setLang(l) {
    lang = l;
    document.documentElement.lang = l;
    texts.forEach(function (t) { t.el.innerHTML = t[l]; });
    alts.forEach(function (t) { t.el.alt = t[l]; });
    $("#lang").value = l;
    $("#error").textContent = "";
    showStatus();
  }
  $("#lang").addEventListener("change", function () { setLang(this.value); store(this.value); });

  /* ---------- Hapur / mbyllur, me orën e Shqipërisë ---------- */
  function nowInAlbania() {
    var p = {};
    new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Tirane", weekday: "short", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
      .formatToParts(new Date()).forEach(function (x) { p[x.type] = x.value; });
    return { d: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(p.weekday), h: +p.hour + p.minute / 60, iso: p.year + "-" + p.month + "-" + p.day };
  }
  function clock(h) { return (h < 10 ? "0" : "") + h + ":00"; }
  function showStatus() {
    var n = nowInAlbania(), t = T[lang], today = C.hours[n.d], s = $("#status"), txt, i, h;
    var open = !!today && n.h >= today[0] && n.h < today[1];
    if (open) { txt = t.open + clock(today[1]); }
    else if (today && n.h < today[0]) { txt = t.opensToday + clock(today[0]); }
    else {
      for (i = 1; i < 8; i++) { h = C.hours[(n.d + i) % 7]; if (h) { break; } }
      txt = i === 1 ? t.opensTom + clock(h[0]) : t.opensDay + t.days[(n.d + i) % 7] + t.at + clock(h[0]);
    }
    s.textContent = txt;
    s.classList.toggle("is-open", open);
    $$("#hours tr").forEach(function (r) { r.classList.toggle("today", +r.getAttribute("data-d") === n.d); });
  }

  /* ---------- 124 vlerësimet: 119 të plota, 5 bosh ---------- */
  var dots = "";
  for (var i = 0; i < 124; i++) { dots += i < 119 ? "<i></i>" : '<i class="o"></i>'; }
  $("#dots").innerHTML = dots;

  /* ---------- Dhëmbi ndjek shërbimin e hapur ---------- */
  var stage = $("#stage"), items = $$("#list details");
  items.forEach(function (d) {
    d.querySelector("summary").addEventListener("click", function () {
      // Në telefon shërbimi i hapur mbetet i dukshëm nën vizatimin e dhëmbit
      if (window.matchMedia("(max-width: 780px)").matches && !d.open) { setTimeout(function () { d.scrollIntoView(); }, 60); }
    });
    d.addEventListener("toggle", function () {
      if (!d.open) { return; }
      items.forEach(function (o) { if (o !== d) { o.open = false; } });
      stage.setAttribute("data-state", d.getAttribute("data-state"));
    });
  });
  $$("[data-pick]").forEach(function (b) {
    b.addEventListener("click", function () {
      $$('#chips input').forEach(function (r) { r.checked = r.value === b.getAttribute("data-pick"); });
      $("#takim").scrollIntoView();
      $("#name").focus({ preventScroll: true });
    });
  });

  /* ---------- Menuja në telefon ---------- */
  var burger = $(".burger"), menu = $("#menu");
  function toggleMenu(open) { menu.classList.toggle("open", open); burger.setAttribute("aria-expanded", String(open)); }
  burger.addEventListener("click", function () { toggleMenu(!menu.classList.contains("open")); });
  menu.addEventListener("click", function (e) { if (e.target.tagName === "A") { toggleMenu(false); } });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { toggleMenu(false); } });

  /* ---------- Takimi në WhatsApp ---------- */
  var date = $("#date"), err = $("#error");
  date.min = nowInAlbania().iso;
  $("#form").addEventListener("submit", function (e) {
    e.preventDefault();
    var t = T[lang], r = $("#chips input:checked"), name = $("#name").value.trim();
    err.textContent = "";
    if (!r) { err.textContent = t.needReason; $("#chips input").focus(); return; }
    if (!name) { err.textContent = t.needName; $("#name").focus(); return; }
    var when = "";
    if (date.value) {
      if (date.value < nowInAlbania().iso) { err.textContent = t.past; date.focus(); return; }
      var p = date.value.split("-"), day = new Date(+p[0], p[1] - 1, +p[2]).getDay();
      if (!C.hours[day]) { err.textContent = t.closed; date.focus(); return; }
      when = " Dita që më përshtatet: " + p[2] + "." + p[1] + "." + p[0] + ", " + $("#part").value + ".";
    } else { when = " Më përshtatet " + $("#part").value + "."; }
    // Mesazhi shkon gjithmonë shqip, sepse e lexon klinika.
    var msg = "Përshëndetje! Jam " + name + " dhe dua të lë një takim. Arsyeja: " + r.value.toLowerCase() + "." + when;
    window.open("https://wa.me/" + C.whatsapp + "?text=" + encodeURIComponent(msg), "_blank", "noopener");
  });

  if (!C.showPrices) { $$("[data-prices]").forEach(function (el) { el.remove(); }); }
  $("#year").textContent = nowInAlbania().iso.slice(0, 4);
  setLang(firstLang());
  setInterval(showStatus, 60000);
})();
