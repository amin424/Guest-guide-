(function () {
  var G = window.GUIDE, lang = 0;
  try { lang = +localStorage.getItem("lang") === 1 ? 1 : 0; } catch (e) {}
  var UI = {
    wifi: ["وای‌فای", "Wi-Fi"], net: ["نام شبکه", "Network"], pass: ["رمز", "Password"],
    copy: ["کپی رمز", "Copy password"], copied: ["رمز کپی شد", "Password copied"], fail: ["رمز را دستی وارد کنید", "Please type it manually"],
    stay: ["اقامت و قوانین", "Your stay"], in: ["ورود", "Check-in"], out: ["تحویل اتاق", "Check-out"],
    food: ["غذا", "Food"], places: ["دیدنی‌ها", "Nearby"], help: ["پرسش‌ها", "Questions"], sos: ["شماره‌های ضروری", "Emergency"],
    call: ["تماس با میزبان", "Call host"], route: ["مسیریابی", "Directions"], here: ["نشانی اقامتگاه", "Our location"], search: ["جستجو در دیدنی‌ها", "Search places"], none: ["موردی پیدا نشد.", "No results."]
  };
  var $ = function (id) { return document.getElementById(id); };
  var t = function (a) { return a[lang]; };
  function el(tag, text, cls) { var n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; }
  function add(p) { for (var i = 1; i < arguments.length; i++) p.appendChild(arguments[i]); return p; }
  function link(text, href, cls) { var a = el("a", text, cls); a.href = href; if (/^http/.test(href)) { a.target = "_blank"; a.rel = "noopener"; } return a; }
  function row(a, b) { return add(el("div", "", "row"), el("span", a), typeof b === "string" ? el("b", b) : b); }
  function section(id) { var s = $(id); s.textContent = ""; add(s, el("h2", t(UI[id]))); return s; }
  function places(box, q) {
    box.textContent = "";
    G.places.filter(function (p) { return (p.name.join(" ") + p.info.join(" ")).toLowerCase().indexOf(q.toLowerCase()) > -1; })
      .forEach(function (p) { add(box, row(t(p.name) + " · " + t(p.info), link(t(UI.route), p.map))); });
    if (!box.firstChild) add(box, el("p", t(UI.none)));
  }
  function render() {
    document.documentElement.lang = lang ? "en" : "fa";
    document.documentElement.dir = lang ? "ltr" : "rtl";
    document.documentElement.style.setProperty("--main", G.colors.main);
    document.documentElement.style.setProperty("--accent", G.colors.accent);
    document.title = t(G.name);
    $("name").textContent = t(G.name); $("welcome").textContent = t(G.welcome);
    $("lang").textContent = lang ? "فارسی" : "English";
    var nav = $("nav"); nav.textContent = "";
    ["wifi", "stay", "food", "places", "help", "sos"].forEach(function (id) { add(nav, link(t(UI[id]), "#" + id)); });
    var s = section("wifi"), b = el("button", t(UI.copy)), st = el("p", "", "status"); b.type = "button"; st.setAttribute("role", "status");
    b.onclick = function () {
      var p = navigator.clipboard ? navigator.clipboard.writeText(G.wifi.pass) : Promise.reject();
      p.then(function () { st.textContent = t(UI.copied); }, function () { st.textContent = t(UI.fail); });
    };
    add(s, row(t(UI.net), G.wifi.ssid), row(t(UI.pass), G.wifi.pass), b, st);
    s = section("stay"); add(s, row(t(UI.in), G.checkin), row(t(UI.out), G.checkout));
    var ul = el("ul"); G.rules.forEach(function (r) { add(ul, el("li", t(r))); }); add(s, ul);
    s = section("food");
    G.meals.forEach(function (m) { add(s, row(t(m.title), lang ? m.time : m.time.replace(" - ", " تا "))); m.items.forEach(function (i) { add(s, row(i[lang], el("span", lang ? i[2].replace(/[۰-۹]/g, function (d) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); }).replace("٬", ",").replace("تومان", "Toman") : i[2]))); }); });
    s = section("places");
    var inp = el("input"), box = el("div"); inp.type = "search"; inp.placeholder = t(UI.search); inp.setAttribute("aria-label", t(UI.search));
    inp.oninput = function () { places(box, inp.value); }; add(s, inp, box); places(box, "");
    s = section("help");
    G.faq.forEach(function (f) { add(s, add(el("details"), el("summary", t(f.q)), el("p", t(f.a)))); });
    s = section("sos"); G.emergency.forEach(function (x) { add(s, row(x[lang], link(x[2], "tel:" + x[2]))); });
    var bar = $("bar"); bar.textContent = "";
    add(bar, link(t(UI.call), "tel:" + G.host.phone, "btn"), link(t(UI.here), G.host.map, "btn alt"));
  }
  $("lang").onclick = function () { lang = 1 - lang; try { localStorage.setItem("lang", lang); } catch (e) {} render(); };
  render();
})();
