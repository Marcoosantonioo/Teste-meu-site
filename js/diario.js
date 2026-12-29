/* Diário: lógica da página diario.html (carregado no fim da página) */
(function () {
  var KEY = "diario_registros_v1";
  var dupOk = false;
  var CFG_KEY = "diario_config_v1";
  var PALETTE = ["#e57373", "#64b5f6", "#81c784", "#ffb74d", "#ba68c8",
                 "#4db6ac", "#f06292", "#9575cd", "#a1887f", "#90a4ae"];
  var MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho",
                "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  var WEEK = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

  var entries = [];
  var cfg = {};
  var selectedDay = null;
  var calRef = new Date();
  var discreet = false;
  var bannerDismissed = false;
  var backupDismissed = false;
  var trash = [];
  var TRASH_KEY = "diario_lixeira_v1";
  var toastTimer = null;
  var statusTimer = null;
  var yearShown = new Date().getFullYear();
  var calView = "mes";

  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function ymd(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function todayStr() { return ymd(new Date()); }
  function parseYmd(s) { var p = s.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function daysBetween(a, b) {
    var p = a.split("-"), q = b.split("-");
    return Math.round((Date.UTC(+q[0], +q[1] - 1, +q[2]) - Date.UTC(+p[0], +p[1] - 1, +p[2])) / 86400000);
  }
  function fmtDate(s) { var p = s.split("-"); return p[2] + "/" + p[1] + "/" + p[0]; }
  function fmtDur(m) {
    if (m == null) return "—";
    var h = Math.floor(m / 60), mm = m % 60;
    if (h && mm) return h + " h " + mm + " min";
    if (h) return h + " h";
    return m + " min";
  }
  function plural(n, s, p) { return n + " " + (n === 1 ? s : p); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function sortedAsc(arr) {
    return arr.slice().sort(function (a, b) { return (a.date + a.time).localeCompare(b.date + b.time); });
  }
  function sortedDesc(arr) { return sortedAsc(arr).reverse(); }
  function hashPinV2(salt, pin) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey("raw", enc.encode(pin), "PBKDF2", false, ["deriveBits"]).then(function (base) {
      return crypto.subtle.deriveBits({ name: "PBKDF2", salt: enc.encode("diario-pin|" + salt), iterations: 200000, hash: "SHA-256" }, base, 256);
    }).then(function (bits) {
      return Array.prototype.map.call(new Uint8Array(bits), function (b) { return ("0" + b.toString(16)).slice(-2); }).join("");
    });
  }
  function pinLimite() { try { return JSON.parse(localStorage.getItem("diario_pin_falhas") || '{"n":0,"ate":0}'); } catch (e) { return { n: 0, ate: 0 }; } }
  function pinRegistraFalha() {
    var s = pinLimite(); s.n = (s.n || 0) + 1;
    if (s.n >= 5) s.ate = Date.now() + Math.min(900000, 30000 * Math.pow(2, s.n - 5));
    try { localStorage.setItem("diario_pin_falhas", JSON.stringify(s)); } catch (e) {}
  }
  function pinZera() { try { localStorage.removeItem("diario_pin_falhas"); } catch (e) {} }
  /* cb(ok, esperaEmSegundos). PIN antigo (djb2) é aceito uma vez e convertido para PBKDF2. */
  function checkPin(pin, cb) {
    var s = pinLimite(), resta = (s.ate || 0) - Date.now();
    if (resta > 0) return cb(false, Math.ceil(resta / 1000));
    function resultado(v) { if (v) pinZera(); else pinRegistraFalha(); cb(v, 0); }
    if (cfg.pinV === 2) {
      hashPinV2(cfg.pinSalt, pin).then(function (h) { resultado(h === cfg.pinHash); }, function () { cb(false, 0); });
      return;
    }
    var v = hashPin(cfg.pinSalt, pin) === cfg.pinHash;
    if (v) hashPinV2(cfg.pinSalt, pin).then(function (h) { cfg.pinHash = h; cfg.pinV = 2; saveCfg(); }, function () {});
    resultado(v);
  }
  function msgEspera(espera) { return espera ? "Muitas tentativas. Aguarde " + espera + " s." : "PIN incorreto."; }
  function hashPin(salt, pin) {
    var s = salt + "|" + pin, h = 5381;
    for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
    return (h >>> 0).toString(36);
  }

  function load() {
    try {
      var r = localStorage.getItem(KEY);
      entries = r ? JSON.parse(r) : [];
      if (!Array.isArray(entries)) entries = [];
    } catch (e) { entries = []; }
    try { cfg = JSON.parse(localStorage.getItem(CFG_KEY) || "{}") || {}; } catch (e) { cfg = {}; }
    cfg.hidden = {};
    try { trash = JSON.parse(localStorage.getItem(TRASH_KEY) || "[]"); } catch (e) { trash = []; }
    if (!Array.isArray(trash)) trash = [];
    var lixAntes = trash.length;
    trash = trash.filter(function (t) { return t && t.entry && daysBetween(ymd(new Date(t.deletedAt)), todayStr()) <= 30; });
    if (trash.length !== lixAntes) {
      var lixApagados = lixAntes - trash.length;
      saveTrash();
      setTimeout(function () { var st0 = $("formStatus"); if (st0) st0.textContent = lixApagados + " item(ns) da lixeira com mais de 30 dias foram apagados."; }, 0);
    }
  }
  function saveEntries() {
    try { localStorage.setItem(KEY, JSON.stringify(entries)); return true; }
    catch (e) { showError("Não foi possível salvar neste navegador. Exporte um backup."); return false; }
  }
  function saveCfg() {
    try { localStorage.setItem(CFG_KEY, JSON.stringify(cfg)); return true; }
    catch (e) { return false; }
  }
  function announce(m) { var r = $("liveRegion"); if (!r) return; r.textContent = ""; setTimeout(function () { r.textContent = m; }, 50); }
  function showError(msg) { announce(msg); $("formError").textContent = msg; $("formError").className = "notice error"; ["date","time","duration","place","placeName"].forEach(function (id) { var f = $(id); if (f) { f.setAttribute("aria-describedby", "formError"); f.setAttribute("aria-invalid", "true"); } }); }
  function clearError() { $("formError").textContent = ""; $("formError").className = "notice"; ["date","time","duration","place","placeName"].forEach(function (id) { var f = $(id); if (f) { f.removeAttribute("aria-describedby"); f.removeAttribute("aria-invalid"); } }); }

  function baseFiltered() {
    var mode = $("period").value;
    var type = $("typeFilter").value;
    var q = $("search").value.trim().toLowerCase();
    var from = $("fromDate").value, to = $("toDate").value;
    var today = todayStr();
    var advLocal = $("advLocal").value.trim().toLowerCase();
    var dMin = parseFloat($("advDurMin").value), dMax = parseFloat($("advDurMax").value);
    var mMin = parseFloat($("advMoodMin").value), mMax = parseFloat($("advMoodMax").value);
    var detail = $("detailFilter").value;
    var tFrom = $("advTimeFrom").value, tTo = $("advTimeTo").value;
    var multiOnly = $("multiDayOnly").checked;
    var dayCounts = {};
    entries.forEach(function (x) { dayCounts[x.date] = (dayCounts[x.date] || 0) + 1; });
    return entries.filter(function (e) {
      if (type && e.place !== type) return false;
      if (multiOnly && dayCounts[e.date] < 2) return false;
      if (advLocal && (e.placeName || "").toLowerCase().indexOf(advLocal) < 0) return false;
      if (tFrom || tTo) {
        var t = e.time || "";
        if (tFrom && tTo && tFrom > tTo) {
          if (t < tFrom && t > tTo) return false;
        } else {
          if (tFrom && t < tFrom) return false;
          if (tTo && t > tTo) return false;
        }
      }
      if (!isNaN(dMin) && (e.duration == null || e.duration < dMin)) return false;
      if (!isNaN(dMax) && (e.duration == null || e.duration > dMax)) return false;
      if (!isNaN(mMin) && (!e.mood || e.mood < mMin)) return false;
      if (!isNaN(mMax) && (!e.mood || e.mood > mMax)) return false;
      if (detail) {
        var parts = detail.split(":");
        if (e[parts[0]] !== parts[1]) return false;
      }
      if (q) {
        var hay = ((e.notes || "") + " " + (e.placeName || "") + " " + (e.place || "")).toLowerCase();
        if (hay.indexOf(q) < 0) return false;
      }
      if (mode === "30" && daysBetween(e.date, today) > 29) return false;
      if (mode === "90" && daysBetween(e.date, today) > 89) return false;
      if (mode === "ano" && e.date.slice(0, 4) !== today.slice(0, 4)) return false;
      if (mode === "custom") {
        if (from && e.date < from) return false;
        if (to && e.date > to) return false;
      }
      return true;
    });
  }

  function renderRitmo() {
    var box = $("ritmoBox");
    box.textContent = "";
    var dates = [];
    entries.forEach(function (e) { if (dates.indexOf(e.date) < 0) dates.push(e.date); });
    dates.sort();
    var today = todayStr();
    var items, since = null;

    if (!dates.length) {
      items = [["Dias desde a última atividade", "—"], ["Último registro", "—"],
               ["Normalmente", "—"], ["Pausa mais longa", "—"]];
    } else {
      var last = dates[dates.length - 1];
      since = daysBetween(last, today);
      var gaps = [];
      for (var i = 1; i < dates.length; i++) gaps.push(daysBetween(dates[i - 1], dates[i]));
      var avg = null, longest = null;
      if (gaps.length) {
        var sum = gaps.reduce(function (a, b) { return a + b; }, 0);
        avg = Math.max(1, Math.round(sum / gaps.length));
        longest = Math.max.apply(null, gaps);
      }
      items = [
        ["Dias desde a última atividade", String(since)],
        ["Último registro", fmtDate(last)],
        ["Normalmente", avg ? "A cada " + plural(avg, "dia", "dias") : "—"],
        ["Pausa mais longa", longest != null ? plural(longest, "dia", "dias") : "—"]
      ];
    }
    items.forEach(function (it) {
      var k = el("div", "kpi");
      k.appendChild(el("span", "kpi-label", it[0]));
      k.appendChild(el("span", "kpi-value", it[1]));
      box.appendChild(k);
    });

    var due = cfg.reminderDays > 0 && (since === null || since >= cfg.reminderDays);
    $("banner").hidden = !(due && !bannerDismissed);
    $("bannerText").textContent = since === null
      ? "Você ainda não tem registros."
      : "Faz " + plural(since, "dia", "dias") + " desde o último registro.";
  }

  function renderCal() {
    var anoMode = calView === "ano";
    $("calViewBtn").textContent = anoMode ? "Ver mês" : "Ver ano";
    $("calWeekHead").hidden = anoMode;
    $("calGrid").hidden = anoMode;
    $("yearBox").hidden = !anoMode;
    if (anoMode) {
      $("calTitle").textContent = String(yearShown);
      renderAnual(baseFiltered());
      return;
    }
    var y = calRef.getFullYear(), m = calRef.getMonth();
    $("calTitle").textContent = MONTHS[m] + " de " + y;
    var counts = {};
    entries.forEach(function (e) { counts[e.date] = (counts[e.date] || 0) + 1; });
    var grid = $("calGrid");
    grid.textContent = "";
    var first = new Date(y, m, 1).getDay();
    var days = new Date(y, m + 1, 0).getDate();
    var today = todayStr();
    for (var i = 0; i < first; i++) grid.appendChild(el("span"));
    for (var d = 1; d <= days; d++) {
      var str = y + "-" + pad(m + 1) + "-" + pad(d);
      var b = el("button", "day" + (counts[str] ? " has" : "") + (str === today ? " today" : "") + (selectedDay === str ? " sel" : ""), String(d));
      b.type = "button";
      b.setAttribute("aria-label", fmtDate(str) + (counts[str] ? ", " + plural(counts[str], "registro", "registros") : ""));
      b.setAttribute("aria-pressed", selectedDay === str ? "true" : "false");
      (function (s2) {
        b.onclick = function () { selectedDay = selectedDay === s2 ? null : s2; renderAll(); };
      })(str);
      grid.appendChild(b);
    }
  }

  function renderList() {
    var list = $("list");
    list.textContent = "";
    var items = baseFiltered();
    if (selectedDay) items = items.filter(function (e) { return e.date === selectedDay; });
    items = sortedDesc(items);

    $("selNote").hidden = !selectedDay;
    if (selectedDay) $("selText").textContent = "Mostrando registros de " + fmtDate(selectedDay) + ".";
    $("count").textContent = plural(items.length, "registro", "registros");

    if (!items.length) {
      list.appendChild(el("div", "empty", entries.length ? "Nenhum registro com esses filtros." : "Nenhum registro ainda. Preencha o formulário para começar."));
      return;
    }

    items.forEach(function (e) {
      var wrap = el("article", "entry");
      var head = el("div", "entry-head");
      head.appendChild(el("strong", "entry-date", fmtDate(e.date)));
      var acts = el("div", "entry-actions");
      var edit = el("button", "btn small", "Editar");
      edit.type = "button";
      edit.onclick = function () { startEdit(e.id); };
      var del = el("button", "btn small danger", "Excluir");
      del.type = "button";
      del.onclick = function () {
        if (del.dataset.armed === "1") { remove(e.id); return; }
        del.dataset.armed = "1";
        del.textContent = "Confirmar";
        del.classList.add("on");
        setTimeout(function () {
          del.dataset.armed = "";
          del.textContent = "Excluir";
          del.classList.remove("on");
        }, 4000);
      };
      var dup = el("button", "btn small", "Duplicar");
      dup.type = "button";
      dup.onclick = function () { duplicate(e.id); };
      acts.appendChild(dup);
      acts.appendChild(edit);
      acts.appendChild(del);
      head.appendChild(acts);
      wrap.appendChild(head);

      var meta = el("div", "meta");
      var placeText = [e.place, e.placeName].filter(Boolean).join(" · ");
      [e.time, fmtDur(e.duration), placeText].forEach(function (v) {
        if (v && v !== "—") meta.appendChild(el("span", null, v));
      });
      wrap.appendChild(meta);
      if (cfg.detailed && (e.prelim || e.condom || e.anal || e.alcohol)) {
        var dl = [];
        if (e.prelim) dl.push("Preliminares: " + PRELIM_LABEL[e.prelim]);
        if (e.condom) dl.push("Preservativo: " + (e.condom === "sim" ? "sim" : "não"));
        if (e.anal) dl.push("Anal: " + (e.anal === "sim" ? "sim" : "não"));
        if (e.alcohol) dl.push("Bebida alcoólica: " + (e.alcohol === "sim" ? "sim" : "não"));
        wrap.appendChild(el("div", "meta", dl.join(" · ")));
      }
      var hist = el("details", "hist");
      hist.appendChild(el("summary", null, "Histórico"));
      var hbox = el("div", "notice");
      hbox.style.marginTop = "6px";
      hbox.appendChild(el("div", null, e.createdAt ? "Criado em " + fmtStamp(e.createdAt) : "Criado antes do histórico ser registrado."));
      (e.history || []).forEach(function (h) {
        hbox.appendChild(el("div", null, "Editado em " + fmtStamp(h.at) + ": " + h.campos.map(function (k) { return FIELD_LABEL[k]; }).join(", ")));
      });
      hist.appendChild(hbox);
      wrap.appendChild(hist);
      if (e.notes) wrap.appendChild(el("p", "note", e.notes));
      list.appendChild(wrap);
    });
  }

  function renderLugares(items) {
    var box = $("lugaresBox");
    box.textContent = "";
    var total = items.length;
    $("lugaresCount").textContent = total ? plural(total, "registro", "registros") : "";
    if (!total) {
      box.appendChild(el("div", "empty", "Os lugares aparecem aqui depois do primeiro registro."));
      return;
    }
    var groups = {};
    items.forEach(function (e) {
      var k = (e.placeName || e.place || "Sem local").trim();
      groups[k] = (groups[k] || 0) + 1;
    });
    var keys = Object.keys(groups).sort(function (a, b) { return groups[b] - groups[a]; });
    var R = 80, C = 2 * Math.PI * R, offset = 0;
    var ns = "http://www.w3.org/2000/svg";
    var svg = document.createElementNS(ns, "svg");
    svg.setAttribute("viewBox", "0 0 200 200");
    svg.setAttribute("class", "donut");
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Gráfico de lugares: " + total + " registros");
    keys.forEach(function (k, i) {
      var len = (groups[k] / total) * C;
      var c = document.createElementNS(ns, "circle");
      c.setAttribute("cx", "100"); c.setAttribute("cy", "100"); c.setAttribute("r", String(R));
      c.setAttribute("fill", "none");
      c.setAttribute("stroke", PALETTE[i % PALETTE.length]);
      c.setAttribute("stroke-width", "36");
      c.setAttribute("stroke-dasharray", len + " " + (C - len));
      c.setAttribute("stroke-dashoffset", String(-offset));
      c.setAttribute("transform", "rotate(-90 100 100)");
      svg.appendChild(c);
      offset += len;
    });
    var t1 = document.createElementNS(ns, "text");
    t1.setAttribute("x", "100"); t1.setAttribute("y", "102"); t1.setAttribute("text-anchor", "middle");
    t1.setAttribute("class", "donut-center"); t1.textContent = String(total);
    var t2 = document.createElementNS(ns, "text");
    t2.setAttribute("x", "100"); t2.setAttribute("y", "120"); t2.setAttribute("text-anchor", "middle");
    t2.setAttribute("class", "donut-sub"); t2.textContent = total === 1 ? "registro" : "registros";
    svg.appendChild(t1); svg.appendChild(t2);

    var body = el("div", "stats-body");
    body.appendChild(svg);
    var ul = el("ul", "legend");
    keys.forEach(function (k, i) {
      var li = el("li");
      var sw = el("span", "swatch");
      sw.style.background = PALETTE[i % PALETTE.length];
      var name = el("span", "legend-name", k);
      name.title = k;
      li.appendChild(sw);
      li.appendChild(name);
      li.appendChild(el("span", "legend-count", String(groups[k])));
      li.appendChild(el("span", "legend-pct", Math.round((groups[k] / total) * 100) + "%"));
      ul.appendChild(li);
    });
    body.appendChild(ul);
    box.appendChild(body);
  }

  var WEEK_FULL = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

  function renderSemana(items) {
    var box = $("semanaBox");
    box.textContent = "";
    var modo = $("semanaModo").value;
    $("semanaMes").hidden = modo !== "mes";
    $("semanaAno").hidden = modo !== "ano";
    var src = items;
    if (modo === "mes") {
      var mv = $("semanaMes").value;
      src = entries.filter(function (e) { return mv && e.date.slice(0, 7) === mv; });
    } else if (modo === "ano") {
      var av = String($("semanaAno").value || "");
      src = entries.filter(function (e) { return av && e.date.slice(0, 4) === av; });
    }
    if (!src.length) {
      box.appendChild(el("div", "empty", "Sem registros neste período."));
      return;
    }
    var counts = [0, 0, 0, 0, 0, 0, 0];
    src.forEach(function (e) { counts[parseYmd(e.date).getDay()]++; });
    var total = src.length;
    var max = Math.max.apply(null, counts.concat([1]));
    var bars = el("div", "bars");
    counts.forEach(function (c, i) {
      var col = el("div", "bar-col");
      col.appendChild(el("span", "bar-val", String(c)));
      var wrap = el("div");
      wrap.style.cssText = "width:100%;height:140px;display:flex;align-items:flex-end;";
      var bar = el("div", "bar");
      bar.style.height = (c ? Math.max(4, Math.round((c / max) * 140)) : 2) + "px";
      if (!c) bar.style.background = "var(--line)";
      wrap.appendChild(bar);
      col.appendChild(wrap);
      col.appendChild(el("span", "bar-label", WEEK[i]));
      col.appendChild(el("span", "bar-val", Math.round((c / total) * 100) + "%"));
      bars.appendChild(col);
    });
    box.appendChild(bars);

    var mn = Math.min.apply(null, counts);
    var text;
    if (mn === max) {
      text = "Distribuição igual entre os dias da semana.";
    } else {
      var hi = [], lo = [];
      counts.forEach(function (c, i) {
        if (c === max) hi.push(WEEK_FULL[i]);
        if (c === mn) lo.push(WEEK_FULL[i]);
      });
      text = "Mais registros: " + hi.join(", ") + " (" + max + "). " +
             "Menos registros: " + lo.join(", ") + " (" + mn + ").";
    }
    box.appendChild(el("p", "notice", text));
  }

  function renderDuracao(items) {
    var box = $("duracaoBox");
    box.textContent = "";
    var durs = items.filter(function (e) { return e.duration != null; }).map(function (e) { return e.duration; });
    var kpis = durs.length
      ? [["Média", fmtDur(Math.round(durs.reduce(function (a, b) { return a + b; }, 0) / durs.length))],
         ["Mais longa", fmtDur(Math.max.apply(null, durs))],
         ["Mais curta", fmtDur(Math.min.apply(null, durs))],
         ["Tempo total", fmtDur(durs.reduce(function (a, b) { return a + b; }, 0))]]
      : [["Média", "—"], ["Mais longa", "—"], ["Mais curta", "—"], ["Tempo total", "—"]];
    kpis.forEach(function (it) {
      var k = el("div", "kpi");
      k.appendChild(el("span", "kpi-label", it[0]));
      k.appendChild(el("span", "kpi-value", it[1]));
      box.appendChild(k);
    });

    var hbox = $("horarioBox");
    hbox.textContent = "";
    hbox.appendChild(el("p", "sub-title", "Horário de início"));
    var buckets = [["Madrugada (0h–4h59)", 0], ["Manhã (5h–11h59)", 0], ["Tarde (12h–17h59)", 0], ["Noite (18h–23h59)", 0]];
    items.forEach(function (e) {
      var h = parseInt((e.time || "0").split(":")[0], 10) || 0;
      var idx = h < 5 ? 0 : h < 12 ? 1 : h < 18 ? 2 : 3;
      buckets[idx][1]++;
    });
    var total = items.length;
    if (!total) {
      hbox.appendChild(el("div", "empty", "Sem registros neste período."));
      return;
    }
    buckets.forEach(function (b) {
      var pct = Math.round((b[1] / total) * 100);
      var row = el("div", "hbar-row");
      var top = el("div", "hbar-top");
      top.appendChild(el("span", null, b[0]));
      top.appendChild(el("span", null, b[1] + " · " + pct + "%"));
      var track = el("div", "hbar-track");
      var fill = el("div", "hbar-fill");
      fill.style.width = pct + "%";
      track.appendChild(fill);
      row.appendChild(top);
      row.appendChild(track);
      hbox.appendChild(row);
    });
  }

  function kpi(label, value) {
    var k = el("div", "kpi");
    k.appendChild(el("span", "kpi-label", label));
    k.appendChild(el("span", "kpi-value", value));
    return k;
  }

  function weekStartOf(d) {
    var x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return x;
  }
  function weekKey(d) { return ymd(weekStartOf(d)); }
  function addDaysStr(s, n) { var d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); }

  function weekRuns() {
    var set = {};
    entries.forEach(function (e) { set[weekKey(parseYmd(e.date))] = true; });
    var keys = Object.keys(set).sort();
    var best = 0, run = 0, prev = null;
    keys.forEach(function (k) {
      run = (prev && daysBetween(prev, k) === 7) ? run + 1 : 1;
      if (run > best) best = run;
      prev = k;
    });
    var thisWeek = weekKey(new Date());
    var cur = 0;
    var start = set[thisWeek] ? thisWeek : addDaysStr(thisWeek, -7);
    while (set[start]) { cur++; start = addDaysStr(start, -7); }
    return { current: cur, best: best };
  }

  function renderExtraRitmo() {
    var box = $("ritmoBox");
    var r = weekRuns();
    box.appendChild(kpi("Semanas seguidas", plural(r.current, "semana", "semanas")));
    box.appendChild(kpi("Maior sequência", plural(r.best, "semana", "semanas")));
    var perDay = {};
    entries.forEach(function (x) { perDay[x.date] = (perDay[x.date] || 0) + 1; });
    var multiDays = Object.keys(perDay).filter(function (k) { return perDay[k] > 1; }).length;
    box.appendChild(kpi("Dias com mais de um registro", plural(multiDays, "dia", "dias")));
    if (cfg.goal > 0) {
      var wk = ymd(weekStartOf(new Date()));
      var count = entries.filter(function (e) {
        var diff = daysBetween(wk, e.date);
        return diff >= 0 && diff < 7;
      }).length;
      box.appendChild(kpi("Meta da semana", count + " de " + cfg.goal));
    }
  }

  function renderMood(items) {
    var moods = items.filter(function (e) { return e.mood; }).map(function (e) { return e.mood; });
    var v = "—";
    if (moods.length) {
      var avg = moods.reduce(function (a, b) { return a + b; }, 0) / moods.length;
      v = avg.toFixed(1).replace(".", ",");
    }
    $("duracaoBox").appendChild(kpi("Humor médio (1 a 5)", v));
  }

  function monthStats(y, m) {
    var prefix = y + "-" + pad(m + 1);
    var list = entries.filter(function (e) { return e.date.slice(0, 7) === prefix; });
    var durs = list.filter(function (e) { return e.duration != null; }).map(function (e) { return e.duration; });
    return {
      n: list.length,
      avg: durs.length ? Math.round(durs.reduce(function (a, b) { return a + b; }, 0) / durs.length) : null
    };
  }

  function renderMeses() {
    var box = $("mesesBox");
    box.textContent = "";
    var year = new Date().getFullYear();
    var labels = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
    var counts = [];
    for (var i = 0; i < 12; i++) counts.push(0);
    entries.forEach(function (e) {
      if (e.date.slice(0, 4) === String(year)) counts[+e.date.slice(5, 7) - 1]++;
    });
    var max = Math.max.apply(null, counts.concat([1]));
    var bars = el("div", "bars");
    counts.forEach(function (c, idx) {
      var col = el("div", "bar-col");
      col.appendChild(el("span", "bar-val", c ? String(c) : ""));
      var wrap = el("div");
      wrap.style.cssText = "width:100%;height:140px;display:flex;align-items:flex-end;";
      var bar = el("div", "bar");
      bar.style.height = (c ? Math.max(4, Math.round((c / max) * 140)) : 2) + "px";
      if (!c) bar.style.background = "var(--line)";
      wrap.appendChild(bar);
      col.appendChild(wrap);
      col.appendChild(el("span", "bar-label", labels[idx]));
      bars.appendChild(col);
    });
    box.appendChild(bars);

    var now = new Date();
    var curY = now.getFullYear(), curM = now.getMonth();
    var prevY = curM === 0 ? curY - 1 : curY, prevM = curM === 0 ? 11 : curM - 1;
    var a = monthStats(curY, curM), b = monthStats(prevY, prevM);
    box.appendChild(el("p", "notice", "Este mês: " + plural(a.n, "registro", "registros") +
      (a.avg != null ? ", duração média de " + fmtDur(a.avg) : "") + "."));
    box.appendChild(el("p", "notice", "Mês anterior: " + plural(b.n, "registro", "registros") +
      (b.avg != null ? ", duração média de " + fmtDur(b.avg) : "") + "."));
  }

  function renderResumo() {
    var y = calRef.getFullYear(), m = calRef.getMonth();
    var prefix = y + "-" + pad(m + 1);
    var list = entries.filter(function (e) { return e.date.slice(0, 7) === prefix; });
    var out = $("resumoBox");
    out.textContent = "";
    if (!list.length) {
      out.className = "empty";
      out.textContent = "Nenhum registro em " + MONTHS[m] + " de " + y + ".";
      return;
    }
    out.className = "resumo-text";
    var days = {}, places = {}, slots = { "Madrugada": 0, "Manhã": 0, "Tarde": 0, "Noite": 0 }, durs = [], moods = [];
    list.forEach(function (e) {
      days[e.date] = true;
      var k = e.placeName || e.place || "Sem local";
      places[k] = (places[k] || 0) + 1;
      var h = parseInt((e.time || "0").split(":")[0], 10) || 0;
      slots[h < 5 ? "Madrugada" : h < 12 ? "Manhã" : h < 18 ? "Tarde" : "Noite"]++;
      if (e.duration != null) durs.push(e.duration);
      if (e.mood) moods.push(e.mood);
    });
    var topPlace = Object.keys(places).sort(function (a, b) { return places[b] - places[a]; })[0];
    var topTime = Object.keys(slots).sort(function (a, b) { return slots[b] - slots[a]; })[0];
    var lines = ["Resumo de " + MONTHS[m] + " de " + y,
      plural(list.length, "registro", "registros") + " em " + plural(Object.keys(days).length, "dia", "dias"),
      "Local mais usado: " + topPlace + " (" + places[topPlace] + ")",
      "Horário mais comum: " + topTime];
    if (durs.length) {
      var total = durs.reduce(function (a, b) { return a + b; }, 0);
      lines.push("Duração média: " + fmtDur(Math.round(total / durs.length)) + "; total: " + fmtDur(total));
    }
    if (moods.length) {
      var mv = moods.reduce(function (a, b) { return a + b; }, 0) / moods.length;
      lines.push("Humor médio: " + mv.toFixed(1).replace(".", ","));
    }
    out.textContent = lines.join("\n");
  }

  function renderIdeas() {
    var list = $("ideaList");
    list.textContent = "";
    var ideas = cfg.ideas || [];
    if (!ideas.length) {
      list.appendChild(el("div", "empty", "Anote aqui lugares ou ideias para registrar depois."));
      return;
    }
    ideas.forEach(function (idea, i) {
      var row = el("div", "short-item");
      row.appendChild(el("span", null, idea));
      var acts = el("div", "entry-actions");
      var use = el("button", "btn small", "Usar");
      use.type = "button";
      use.onclick = function () {
        $("placeName").value = idea;
        cfg.ideas.splice(i, 1);
        saveCfg();
        renderIdeas();
        $("form").scrollIntoView({ behavior: "smooth", block: "start" });
      };
      var rm = el("button", "btn small danger", "Remover");
      rm.type = "button";
      rm.onclick = function () {
        cfg.ideas.splice(i, 1);
        saveCfg();
        renderIdeas();
      };
      acts.appendChild(use);
      acts.appendChild(rm);
      row.appendChild(acts);
      list.appendChild(row);
    });
  }

  function renderBackupBanner() {
    var today = todayStr();
    var due = cfg.backupDays > 0 && (!cfg.lastBackup || daysBetween(cfg.lastBackup, today) >= cfg.backupDays);
    $("bannerBackup").hidden = !(due && !backupDismissed);
    $("bannerBackupText").textContent = cfg.lastBackup
      ? "Último backup em " + fmtDate(cfg.lastBackup) + ". Vale exportar um novo."
      : "Você ainda não exportou nenhum backup.";
  }

  var SECTIONS = [
    ["ritmo", "Ritmo", "ritmo-title"],
    ["calendario", "Calendário", "cal-title"],
    ["registros", "Registros", "list-title"],
    ["lugares", "Lugares", "lugares-title"],
    ["semana", "Dia da semana", "semana-title"],
    ["duracao", "Duração e horário", "dur-title"],
    ["meses", "Meses", "meses-title"],
    ["resumo", "Resumo do mês", "resumo-title"],
    ["ideias", "Ideias de lugares", "ideas-title"],
    ["detalhes", "Detalhes", "detail-title"],
    ["tendencia", "Tendência de duração", "trend-title"],
    ["lixeira", "Lixeira", "trash-title"]
  ];

  function applySections() {
    SECTIONS.forEach(function (s) {
      var node = $(s[2]);
      if (node) node.closest(".card").hidden = !!(cfg.hidden && cfg.hidden[s[0]]);
    });
  }

  function applyAppearance() {
    var html = document.documentElement, body = document.body;
    if (cfg.theme === "claro") html.setAttribute("data-theme", "light");
    else if (cfg.theme === "escuro") html.setAttribute("data-theme", "dark");
    else html.removeAttribute("data-theme");
    if (cfg.palette && cfg.palette !== "vinho") body.setAttribute("data-palette", cfg.palette);
    else body.removeAttribute("data-palette");
    body.style.fontSize = { normal: "17px", grande: "20px", muito: "23px" }[cfg.textSize || "normal"];
    body.classList.toggle("contraste", !!cfg.contrast);
  }

  function renderSettingsExtra() {
    $("goalDays").value = cfg.goal || 0;
    $("backupDays").value = cfg.backupDays || 0;
    $("themeSel").value = cfg.theme || "auto";
    $("paletteSel").value = cfg.palette || "vinho";
    $("textSel").value = cfg.textSize || "normal";
    $("contrastChk").checked = !!cfg.contrast;
    $("detailChk").checked = !!cfg.detailed;
    var box = $("sectionsBox");
    box.textContent = "";
    SECTIONS.forEach(function (s) {
      var lab = el("label", "check");
      var cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = !(cfg.hidden && cfg.hidden[s[0]]);
      cb.onchange = function () {
        cfg.hidden = cfg.hidden || {};
        cfg.hidden[s[0]] = !cb.checked;
        saveCfg();
        renderAll();
      };
      lab.appendChild(cb);
      lab.appendChild(document.createTextNode(" " + s[1]));
      box.appendChild(lab);
    });
  }

  var PRELIM_LABEL = { none: "Não houve", me: "Só eu recebi", her: "Só ela recebeu", both: "Ambos receberam" };

  function barRow(label, count, total) {
    var pct = total ? Math.round((count / total) * 100) : 0;
    var row = el("div", "hbar-row");
    var top = el("div", "hbar-top");
    top.appendChild(el("span", null, label));
    top.appendChild(el("span", null, count + " · " + pct + "%"));
    var track = el("div", "hbar-track");
    var fill = el("div", "hbar-fill");
    fill.style.width = pct + "%";
    track.appendChild(fill);
    row.appendChild(top);
    row.appendChild(track);
    return row;
  }

  var HEAT_COLORS = ["var(--line)", "#e9c9d4", "#d88ba6", "#b44c74", "#7d2e4a"];

  function renderHeat(items) {
    var box = $("heatBox");
    box.textContent = "";
    var rows = [["Madrugada", 0, 4], ["Manhã", 5, 11], ["Tarde", 12, 17], ["Noite", 18, 23]];
    var grid = [];
    rows.forEach(function () { grid.push([0, 0, 0, 0, 0, 0, 0]); });
    items.forEach(function (e) {
      var h = parseInt((e.time || "0").split(":")[0], 10) || 0;
      var r = h < 5 ? 0 : h < 12 ? 1 : h < 18 ? 2 : 3;
      grid[r][parseYmd(e.date).getDay()]++;
    });
    var max = 1;
    grid.forEach(function (row) { row.forEach(function (c) { if (c > max) max = c; }); });

    var wrap = el("div");
    wrap.style.cssText = "display:grid;grid-template-columns:78px repeat(7,1fr);gap:4px;align-items:center;";
    wrap.appendChild(el("span"));
    WEEK.forEach(function (d) {
      var h = el("span", "bar-label", d);
      h.style.marginTop = "0";
      h.style.textAlign = "center";
      wrap.appendChild(h);
    });
    rows.forEach(function (rw, r) {
      wrap.appendChild(el("span", "bar-label", rw[0]));
      grid[r].forEach(function (c, d) {
        var lvl = c === 0 ? 0 : Math.min(4, Math.ceil((c / max) * 4));
        var cell = el("div", "heat-cell", c ? String(c) : "");
        cell.style.background = HEAT_COLORS[lvl];
        cell.style.color = lvl >= 3 ? "#fff" : "var(--ink)";
        cell.title = WEEK_FULL[d] + ", " + rw[0].toLowerCase() + ": " + plural(c, "registro", "registros");
        wrap.appendChild(cell);
      });
    });
    box.appendChild(wrap);
    box.appendChild(el("p", "notice", "Quanto mais escuro o quadrado, mais registros naquele dia da semana e faixa de horário."));
  }

  function renderDetalhes(items) {
    var card = $("detail-title").closest(".card");
    var box = $("detalheBox");
    $("detailBox").hidden = !cfg.detailed;
    $("detailFilterWrap").hidden = !cfg.detailed;
    if (!cfg.detailed) $("detailFilter").value = "";
    card.hidden = !cfg.detailed || !!(cfg.hidden && cfg.hidden.detalhes);
    if (!cfg.detailed) return;
    box.textContent = "";

    var withPrelim = items.filter(function (e) { return e.prelim; });
    var withCondom = items.filter(function (e) { return e.condom; });
    var withAnal = items.filter(function (e) { return e.anal; });
    var answered = items.filter(function (e) { return e.prelim || e.condom || e.anal || e.alcohol; });
    $("detailCount").textContent = answered.length ? plural(answered.length, "registro", "registros") : "";

    if (!answered.length) {
      box.appendChild(el("div", "empty", "Sem dados detalhados neste período."));
      return;
    }

    box.appendChild(el("p", "sub-title", "Preliminares"));
    if (withPrelim.length) {
      ["none", "me", "her", "both"].forEach(function (k) {
        var c = withPrelim.filter(function (e) { return e.prelim === k; }).length;
        box.appendChild(barRow(PRELIM_LABEL[k], c, withPrelim.length));
      });
    } else {
      box.appendChild(el("p", "notice", "Nenhum registro com preliminares informadas."));
    }

    box.appendChild(el("p", "sub-title", "Preservativo"));
    if (withCondom.length) {
      var cs = withCondom.filter(function (e) { return e.condom === "sim"; }).length;
      box.appendChild(barRow("Sim", cs, withCondom.length));
      box.appendChild(barRow("Não", withCondom.length - cs, withCondom.length));
    } else {
      box.appendChild(el("p", "notice", "Nenhum registro com essa informação."));
    }

    box.appendChild(el("p", "sub-title", "Anal"));
    if (withAnal.length) {
      var as = withAnal.filter(function (e) { return e.anal === "sim"; }).length;
      box.appendChild(barRow("Sim", as, withAnal.length));
      box.appendChild(barRow("Não", withAnal.length - as, withAnal.length));
    } else {
      box.appendChild(el("p", "notice", "Nenhum registro com essa informação."));
    }

    var withAlcohol = items.filter(function (e) { return e.alcohol; });
    box.appendChild(el("p", "sub-title", "Bebida alcoólica"));
    if (withAlcohol.length) {
      var al = withAlcohol.filter(function (e) { return e.alcohol === "sim"; }).length;
      box.appendChild(barRow("Sim", al, withAlcohol.length));
      box.appendChild(barRow("Não", withAlcohol.length - al, withAlcohol.length));
    } else {
      box.appendChild(el("p", "notice", "Nenhum registro com essa informação."));
    }
  }

  var BG_PRESETS = [
    ["Creme", "#f6f1ea"], ["Branco", "#ffffff"], ["Azul claro", "#eef3f7"],
    ["Verde claro", "#f2f5ef"], ["Rosa claro", "#f7eef1"], ["Escuro", "#1c1519"], ["Azul escuro", "#1e2430"]
  ];

  function hexToRgb(h) {
    h = h.replace("#", "");
    return [parseInt(h.substr(0, 2), 16), parseInt(h.substr(2, 2), 16), parseInt(h.substr(4, 2), 16)];
  }
  function mixHex(h, target, t) {
    var a = hexToRgb(h), b = hexToRgb(target);
    return "#" + [0, 1, 2].map(function (i) {
      var v = Math.round(a[i] + (b[i] - a[i]) * t);
      return (v < 16 ? "0" : "") + v.toString(16);
    }).join("");
  }
  function isDarkHex(h) {
    var c = hexToRgb(h);
    return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) / 255 < 0.5;
  }

  function applyBackground() {
    var root = document.documentElement.style;
    ["--bg", "--surface", "--ink", "--muted", "--line"].forEach(function (v) { root.removeProperty(v); });
    if (cfg.bg) {
      var bg = cfg.bg, dark = isDarkHex(bg);
      root.setProperty("--bg", bg);
      root.setProperty("--surface", dark ? mixHex(bg, "#ffffff", 0.06) : mixHex(bg, "#ffffff", 0.55));
      root.setProperty("--ink", dark ? "#f3e9ec" : "#2b1f24");
      root.setProperty("--muted", dark ? "#b5a4aa" : "#6e5f65");
      root.setProperty("--line", dark ? "#3d3036" : mixHex(bg, "#000000", 0.12));
    }
    if (cfg.fg) {
      root.setProperty("--ink", cfg.fg);
      root.setProperty("--muted", mixHex(cfg.fg, "#888888", 0.35));
    }
  }

  var FG_PRESETS = ["#2b1f24", "#000000", "#ffffff", "#7d2e4a", "#1d5a66", "#5b4636", "#f3e9ec", "#2f5d3a"];

  function renderFgSwatches() {
    var box = $("fgSwatches");
    box.textContent = "";
    FG_PRESETS.forEach(function (c) {
      var b = el("button", "btn small", "");
      b.type = "button";
      b.setAttribute("aria-label", "Cor da letra " + c);
      b.title = c;
      b.style.width = "44px";
      b.style.background = c;
      b.style.borderWidth = "2px";
      b.style.borderColor = cfg.fg === c ? "var(--accent)" : "var(--line)";
      b.onclick = function () {
        cfg.fg = c;
        saveCfg();
        renderAll();
      };
      box.appendChild(b);
    });
    $("fgPicker").value = cfg.fg || "#2b1f24";
  }

  function renderBgSwatches() {
    var box = $("bgSwatches");
    box.textContent = "";
    BG_PRESETS.forEach(function (p) {
      var b = el("button", "btn small", "");
      b.type = "button";
      b.title = p[0];
      b.setAttribute("aria-label", "Cor de fundo: " + p[0]);
      b.style.width = "44px";
      b.style.background = p[1];
      b.style.borderWidth = "2px";
      b.style.borderColor = (cfg.bg || "#f6f1ea") === p[1] ? "var(--accent)" : "var(--line)";
      b.onclick = function () {
        cfg.bg = p[1];
        saveCfg();
        renderAll();
      };
      box.appendChild(b);
    });
    $("bgPicker").value = cfg.bg || "#f6f1ea";
  }

  function renderAll() {
    applyAppearance();
    applyBackground();
    renderBgSwatches();
    renderFgSwatches();
    applySections();
    renderShortcuts();
    renderRitmo();
    renderExtraRitmo();
    renderCal();
    renderList();
    renderIdeas();
    renderBackupBanner();
    var base = baseFiltered();
    renderLugares(base);
    renderSemana(base);
    renderDuracao(base);
    renderHeat(base);
    renderMood(base);
    renderMeses();
    renderResumo();
    renderDetalhes(base);
    renderTendencia(base);
    renderLixeira();
  }

  function updatePlaceHint() {
    var t = $("placeName").value.trim().toLowerCase();
    var n = t ? entries.filter(function (x) { return (x.placeName || "").trim().toLowerCase() === t; }).length : 0;
    $("placeHint").textContent = n ? "Usado " + n + (n === 1 ? " vez" : " vezes") : "";
  }

  function renderShortcuts() {
    updatePlaceHint();
    var dl = $("placeList");
    dl.textContent = "";
    var seen = {};
    (cfg.places || []).forEach(function (p) {
      if (!seen[p.name]) { seen[p.name] = 1; dl.appendChild(new Option(p.name)); }
    });
    entries.forEach(function (x) {
      var n = (x.placeName || "").trim();
      if (n && !seen[n]) { seen[n] = 1; dl.appendChild(new Option(n)); }
    });
    var sel = $("shortcut");
    var current = sel.value;
    sel.textContent = "";
    sel.appendChild(new Option("Nenhum", ""));
    (cfg.places || []).forEach(function (p, i) {
      sel.appendChild(new Option(p.name + " (" + p.type + ")", String(i)));
    });
    if (current !== "" && cfg.places && cfg.places[+current]) sel.value = current;

    var list = $("shortList");
    list.textContent = "";
    (cfg.places || []).forEach(function (p, i) {
      var row = el("div", "short-item");
      var txt = el("span");
      txt.appendChild(el("span", null, p.name + " "));
      txt.appendChild(el("span", "muted", "· " + p.type));
      var rm = el("button", "btn small danger", "Remover");
      rm.type = "button";
      rm.onclick = function () {
        cfg.places.splice(i, 1);
        saveCfg();
        renderShortcuts();
      };
      row.appendChild(txt);
      row.appendChild(rm);
      list.appendChild(row);
    });
  }

  function duplicate(id) {
    var e = entries.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    $("editId").value = "";
    $("date").value = todayStr();
    $("time").value = e.time;
    $("duration").value = e.duration != null ? e.duration : "";
    $("place").value = e.place || "";
    $("placeName").value = e.placeName || "";
    $("notes").value = e.notes || "";
    $("mood").value = e.mood ? String(e.mood) : "";
    $("prelim").value = e.prelim || "";
    $("condom").value = e.condom || "";
    $("anal").value = e.anal || "";
    $("alcohol").value = e.alcohol || "";
    $("form-title").textContent = "Novo registro (cópia)";
    $("submitBtn").textContent = "Salvar registro";
    $("cancelEdit").hidden = false;
    clearError();
    updatePlaceHint();
    $("form").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function resetForm() {
    $("form").reset();
    $("editId").value = "";
    $("form-title").textContent = "Novo registro";
    $("submitBtn").textContent = "Salvar registro";
    $("cancelEdit").hidden = true;
    clearError();
    updatePlaceHint();
  }

  function startEdit(id) {
    var e = entries.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    $("editId").value = e.id;
    $("date").value = e.date;
    $("time").value = e.time;
    $("duration").value = e.duration != null ? e.duration : "";
    $("place").value = e.place || "";
    $("placeName").value = e.placeName || "";
    $("notes").value = e.notes || "";
    $("mood").value = e.mood ? String(e.mood) : "";
    $("prelim").value = e.prelim || "";
    $("condom").value = e.condom || "";
    $("anal").value = e.anal || "";
    $("alcohol").value = e.alcohol || "";
    $("form-title").textContent = "Editar registro";
    $("submitBtn").textContent = "Atualizar registro";
    $("cancelEdit").hidden = false;
    clearError();
    updatePlaceHint();
    $("form").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function flashStatus(msg) {
    $("formStatus").textContent = msg;
    clearTimeout(statusTimer);
    statusTimer = setTimeout(function () { $("formStatus").textContent = ""; }, 3000);
  }

  function remove(id) {
    var e = entries.filter(function (x) { return x.id === id; })[0];
    if (!e) return;
    entries = entries.filter(function (x) { return x.id !== id; });
    trash.push({ entry: e, deletedAt: new Date().toISOString() });
    saveEntries();
    saveTrash();
    renderAll();
    showToast("Registro movido para a lixeira.", id);
    var u = $("toastUndo"); if (u) u.focus();
  }

  var FIELD_KEYS = ["date", "time", "duration", "place", "placeName", "notes", "mood", "prelim", "condom", "anal", "alcohol"];
  var FIELD_LABEL = {
    date: "data", time: "horário", duration: "duração", place: "tipo de local",
    placeName: "local exato", notes: "observações", mood: "humor",
    prelim: "preliminares", condom: "preservativo", anal: "anal", alcohol: "bebida alcoólica"
  };

  function fmtStamp(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return "";
    return d.toLocaleDateString("pt-BR") + " às " + pad(d.getHours()) + ":" + pad(d.getMinutes());
  }

  function saveTrash() {
    try { localStorage.setItem(TRASH_KEY, JSON.stringify(trash)); } catch (x) { /* ignora */ }
  }

  function restoreFromTrash(id) {
    var t = trash.filter(function (x) { return x.entry.id === id; })[0];
    if (!t) return;
    trash = trash.filter(function (x) { return x.entry.id !== id; });
    if (!entries.some(function (x) { return x.id === id; })) entries.push(t.entry);
    saveEntries();
    saveTrash();
    renderAll();
  }

  function askConfirm(msg, cb) {
    var d = document.createElement("dialog");
    d.className = "confirm-dialog";
    d.setAttribute("aria-label", msg);
    d.innerHTML = '<p></p><div class="inline"><button type="button" class="btn small" data-r="nao">Cancelar</button> <button type="button" class="btn small on" data-r="sim">Confirmar</button></div>';
    d.querySelector("p").textContent = msg;
    document.body.appendChild(d);
    var feito = false;
    function fim(v) { if (feito) return; feito = true; try { d.close(); } catch (e) {} d.remove(); cb(v); }
    d.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("[data-r]"); if (b) fim(b.dataset.r === "sim"); });
    d.addEventListener("cancel", function () { fim(false); });
    if (typeof d.showModal === "function") { d.showModal(); d.querySelector('[data-r="nao"]').focus(); }
    else { d.setAttribute("open", ""); var bn = d.querySelector('[data-r="nao"]'); if (bn) bn.focus(); }
  }
  function showToast(msg, id) {
    announce(msg);
    $("toastText").textContent = msg;
    $("toastUndo").onclick = function () { restoreFromTrash(id); hideToast(); };
    $("toast").hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(hideToast, 6000);
  }
  function hideToast() {
    $("toast").hidden = true;
    clearTimeout(toastTimer);
  }

  function renderLixeira() {
    var box = $("lixeiraBox");
    box.textContent = "";
    $("emptyTrash").hidden = !trash.length;
    if (!trash.length) {
      box.appendChild(el("div", "empty", "A lixeira está vazia."));
      return;
    }
    trash.slice().reverse().forEach(function (t) {
      var row = el("div", "short-item");
      var txt = el("span");
      txt.appendChild(el("span", null, fmtDate(t.entry.date) + " · " + t.entry.time + " "));
      txt.appendChild(el("span", "muted", "· apagado em " + fmtStamp(t.deletedAt)));
      var btn = el("button", "btn small on", "Restaurar");
      btn.type = "button";
      btn.onclick = function () { restoreFromTrash(t.entry.id); };
      row.appendChild(txt);
      row.appendChild(btn);
      box.appendChild(row);
    });
  }

  function renderTendencia(items) {
    var box = $("trendBox");
    box.textContent = "";
    var now = new Date();
    var months = [];
    for (var i = 11; i >= 0; i--) {
      var d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push({ key: d.getFullYear() + "-" + pad(d.getMonth() + 1), label: MONTHS[d.getMonth()].slice(0, 3) });
    }
    var vals = months.map(function (m) {
      var durs = items.filter(function (e) { return e.date.slice(0, 7) === m.key && e.duration != null; })
                      .map(function (e) { return e.duration; });
      return durs.length ? durs.reduce(function (a, b) { return a + b; }, 0) / durs.length : null;
    });
    var known = vals.filter(function (v) { return v !== null; });
    if (known.length < 2) {
      box.appendChild(el("div", "empty", "Registre a duração em pelo menos dois meses para ver a tendência."));
      return;
    }
    var W = 320, H = 180, P = 28;
    var max = Math.max.apply(null, known.concat([1]));
    function xs(i) { return P + i * (W - 2 * P) / 11; }
    function ys(v) { return H - P - (v / max) * (H - 2 * P); }
    function node(name, attrs) {
      var n = document.createElementNS("http://www.w3.org/2000/svg", name);
      Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); });
      return n;
    }
    var svg = node("svg", { viewBox: "0 0 " + W + " " + H, width: "100%", role: "img",
      "aria-label": "Duração média por mês nos últimos 12 meses" });
    svg.style.maxWidth = "100%";
    svg.appendChild(node("line", { x1: P, y1: H - P, x2: W - P, y2: H - P }));
    svg.lastChild.style.stroke = "var(--line)";
    var pts = [];
    vals.forEach(function (v, i) { if (v !== null) pts.push(xs(i) + "," + ys(v)); });
    var line = node("polyline", { points: pts.join(" "), "stroke-width": 2.5 });
    line.style.fill = "none";
    line.style.stroke = "var(--accent)";
    svg.appendChild(line);
    vals.forEach(function (v, i) {
      if (v === null) return;
      var c = node("circle", { cx: xs(i), cy: ys(v), r: 3.5 });
      c.style.fill = "var(--accent)";
      svg.appendChild(c);
      var lb = node("text", { x: xs(i), y: H - 8, "text-anchor": "middle", "font-size": 10 });
      lb.style.fill = "var(--muted)";
      lb.textContent = months[i].label;
      svg.appendChild(lb);
    });
    var top = node("text", { x: P, y: 14, "font-size": 11 });
    top.style.fill = "var(--muted)";
    top.textContent = "máx: " + fmtDur(Math.round(max));
    svg.appendChild(top);
    box.appendChild(svg);
    box.appendChild(el("p", "notice", "Média de duração por mês, nos últimos 12 meses."));
  }

  function renderAnual(items) {
    var box = $("yearBox");
    box.textContent = "";
    var counts = {};
    items.forEach(function (e) { counts[e.date] = (counts[e.date] || 0) + 1; });
    var today = todayStr();
    for (var m = 0; m < 12; m++) {
      var wrap = el("div", "mini");
      wrap.appendChild(el("div", "mini-title", MONTHS[m].charAt(0).toUpperCase() + MONTHS[m].slice(1)));
      var grid = el("div", "mini-grid");
      var lead = new Date(yearShown, m, 1).getDay();
      var days = new Date(yearShown, m + 1, 0).getDate();
      for (var k = 0; k < lead; k++) grid.appendChild(el("span"));
      for (var d = 1; d <= days; d++) {
        var str = yearShown + "-" + pad(m + 1) + "-" + pad(d);
        var c = counts[str] || 0;
        var lvl = c > 4 ? 4 : c;
        var cls = "mini-day l" + lvl + (selectedDay === str ? " sel" : "") + (str === today ? " today" : "");
        var b = el("button", cls, String(d));
        b.type = "button";
        b.title = fmtDate(str) + (c ? ": " + plural(c, "registro", "registros") : "");
        b.setAttribute("aria-label", b.title);
        (function (s) {
          b.onclick = function () { selectedDay = selectedDay === s ? null : s; renderAll(); };
        })(str);
        grid.appendChild(b);
      }
      wrap.appendChild(grid);
      box.appendChild(wrap);
    }
  }

  $("form").addEventListener("submit", function (ev) {
    ev.preventDefault();
    clearError();
    var date = $("date").value, time = $("time").value, dur = $("duration").value;
    if (!date) return showError("Informe a data.");
    if (!time) return showError("Informe o horário de início.");
    if (dur !== "" && (isNaN(+dur) || +dur < 0 || +dur > 1440)) {
      return showError("A duração deve ser entre 0 e 1440 minutos.");
    }
    var data = {
      date: date,
      time: time,
      duration: dur === "" ? null : Math.round(+dur),
      place: $("place").value,
      placeName: $("placeName").value.trim(),
      notes: $("notes").value.trim(),
      mood: $("mood").value ? +$("mood").value : null,
      prelim: cfg.detailed && $("prelim").value ? $("prelim").value : null,
      condom: cfg.detailed && $("condom").value ? $("condom").value : null,
      anal: cfg.detailed && $("anal").value ? $("anal").value : null,
      alcohol: cfg.detailed && $("alcohol").value ? $("alcohol").value : null
    };
    var editId = $("editId").value;
    var sameSlot = entries.some(function (x) {
      return x.id !== editId && x.date === data.date && x.time === data.time;
    });
    if (sameSlot && !dupOk) { dupOk = true; return showError("Já existe um registro nesta data e horário. Clique em Salvar de novo para salvar mesmo assim."); }
    dupOk = false;
    if (editId) {
      var idx = -1;
      entries.forEach(function (x, i) { if (x.id === editId) idx = i; });
      if (idx > -1) {
        var prev = entries[idx];
        if (!cfg.detailed) {
          data.prelim = prev.prelim || null;
          data.condom = prev.condom || null;
          data.anal = prev.anal || null;
          data.alcohol = prev.alcohol || null;
        }
        var changed = FIELD_KEYS.filter(function (k) {
          return String(prev[k] == null ? "" : prev[k]) !== String(data[k] == null ? "" : data[k]);
        });
        data.createdAt = prev.createdAt || null;
        data.history = (prev.history || []).slice();
        if (changed.length) data.history.push({ at: new Date().toISOString(), campos: changed });
        if (data.history.length > 50) data.history = data.history.slice(-50);
        data.updatedAt = changed.length ? new Date().toISOString() : (prev.updatedAt || prev.createdAt || null);
    if (changed.length) data.dispositivo = dispositivoLocal();
    else if (prev.dispositivo) data.dispositivo = prev.dispositivo;
        entries[idx] = Object.assign({ id: editId }, data);
      }
    } else {
      data.id = String(Date.now()) + Math.random().toString(36).slice(2, 7);
      data.createdAt = new Date().toISOString();
      data.history = [];
      data.updatedAt = data.createdAt;
    data.dispositivo = dispositivoLocal();
      entries.push(data);
    }
    if (saveEntries()) {
      flashStatus(editId ? "Registro atualizado." : "Registro salvo.");
      resetForm();
      renderAll();
    }
  });
  $("cancelEdit").addEventListener("click", resetForm);

  $("placeName").addEventListener("input", function () {
    var t = this.value.trim();
    var match = (cfg.places || []).filter(function (x) { return x.name === t; })[0];
    $("place").value = match ? match.type : "";
    updatePlaceHint();
  });

  $("shortcut").addEventListener("change", function () {
    var p = (cfg.places || [])[+this.value];
    if (!p) return;
    $("place").value = p.type;
    $("placeName").value = p.name;
  });

  $("nowBtn").addEventListener("click", function () {
    var now = new Date();
    $("date").value = ymd(now);
    $("time").value = pad(now.getHours()) + ":" + pad(now.getMinutes());
    $("duration").focus();
  });

  $("shortAdd").addEventListener("click", function () {
    var name = $("shortName").value.trim();
    if (!name) return settingsMsg("Informe o nome do local.", true);
    cfg.places = cfg.places || [];
    cfg.places.push({ name: name, type: $("shortType").value });
    saveCfg();
    $("shortName").value = "";
    renderShortcuts();
    settingsMsg("Atalho adicionado.");
  });

  $("calPrev").addEventListener("click", function () {
    if (calView === "ano") yearShown--;
    else calRef = new Date(calRef.getFullYear(), calRef.getMonth() - 1, 1);
    renderAll();
  });
  $("calNext").addEventListener("click", function () {
    if (calView === "ano") yearShown++;
    else calRef = new Date(calRef.getFullYear(), calRef.getMonth() + 1, 1);
    renderAll();
  });
  $("calViewBtn").addEventListener("click", function () {
    calView = calView === "ano" ? "mes" : "ano";
    renderAll();
  });
  $("clearSel").addEventListener("click", function () { selectedDay = null; renderAll(); });

  $("period").addEventListener("change", function () {
    $("customWrap").hidden = this.value !== "custom";
    renderAll();
  });
  $("fromDate").addEventListener("change", renderAll);
  $("toDate").addEventListener("change", renderAll);
  $("typeFilter").addEventListener("change", renderAll);
  $("search").addEventListener("input", renderAll);

  function backupMsg(texto, erro) {
    var el = $("backupStatus");
    if (el) {
      el.textContent = texto;
      el.className = erro ? "notice error" : "notice";
      if (el.scrollIntoView) el.scrollIntoView({ block: "nearest" });
    }
    announce(texto);
  }
  function backupErro(texto) { backupMsg(texto, true); showError(texto); }
  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(url); a.remove(); }, 0);
  }
  $("exportJson").addEventListener("click", function () {
    downloadBlob(new Blob([JSON.stringify({ formato: "diario-backup-v2", lancamentos: entries, lixeira: trash }, null, 2)], { type: "application/json" }),
      "diario-backup-" + todayStr() + ".json");
    // backup comum não conta como backup cifrado: não altera lastBackup (o lembrete cobra só o cifrado)
    backupMsg("Backup comum gerado sem cifragem. O lembrete de backup cifrado continua ativo.", false);
    announce("Backup comum gerado sem cifragem.");
  });
  function csvCell(v) {
    v = String(v == null ? "" : v);
    return /[;"\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  }
  $("exportCsv").addEventListener("click", function () {
    var rows = [["data", "hora", "duracao_min", "tipo_local", "local_exato", "observacoes",
                 "humor_1_a_5", "preliminares", "preservativo", "anal", "bebida_alcoolica"]];
    sortedAsc(entries).forEach(function (e) {
      rows.push([e.date, e.time, e.duration == null ? "" : e.duration, e.place || "", e.placeName || "",
                 (e.notes || "").replace(/\r?\n/g, " "), e.mood || "",
                 e.prelim ? PRELIM_LABEL[e.prelim] : "",
                 e.condom ? (e.condom === "sim" ? "sim" : "não") : "",
                 e.anal ? (e.anal === "sim" ? "sim" : "não") : "",
                 e.alcohol ? (e.alcohol === "sim" ? "sim" : "não") : ""]);
    });
    var csv = "\uFEFF" + rows.map(function (r) { return r.map(csvCell).join(";"); }).join("\r\n");
    downloadBlob(new Blob([csv], { type: "text/csv;charset=utf-8" }), "diario-" + todayStr() + ".csv");
  });

  $("importFile").addEventListener("change", function (ev) {
    var file = ev.target.files && ev.target.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = async function () {
      try {
        var parsed = JSON.parse(reader.result);
          var _el = $("formStatus"); if (_el) _el.textContent = "Descriptografando, aguarde…";
        var decifrado = parsed && parsed.formato === "diario-cifrado-v1" ? await decryptBackup(parsed) : parsed;
        var norm = normalizaBackup(decifrado);
        var incoming = norm.lan;
        var r = mesclaRegistros(entries, incoming);
        entries.splice(0, entries.length);
        r.lista.forEach(function (x) { entries.push(x); });
        var add = r.add, upd = r.upd, ign = r.ign;
        var idsLix = {}, idsVivos = {}, lixAdd = 0;
        trash.forEach(function (t) { if (t && t.entry) idsLix[t.entry.id] = true; });
        entries.forEach(function (x) { idsVivos[x.id] = true; });
        norm.lix.forEach(function (t) {
          if (!(t && validaLancamento(t.entry) && typeof t.deletedAt === "string")) return;
          if (idsLix[t.entry.id] || idsVivos[t.entry.id]) return;
          trash.push(t); idsLix[t.entry.id] = true; lixAdd++;
        });
        if (lixAdd) saveTrash();
        saveEntries();
        clearError();
        renderAll();
        var resumo = add + " adicionado(s), " + upd + " atualizado(s), " + ign + " ignorado(s) (já existiam ou sem dados válidos)" + (lixAdd ? "; " + lixAdd + " na lixeira." : ".");
        // cancela o temporizador de mensagens anteriores, que limparia o resumo
        if (typeof statusTimer !== "undefined") clearTimeout(statusTimer);
        var st = $("formStatus");
        if (st) st.textContent = resumo;
        announce(resumo);
        if (st) { st.setAttribute("tabindex", "-1"); st.focus(); }
      } catch (e) {
        var _el2 = $("formStatus"); if (_el2) _el2.textContent = "";
        showError(e.message === "senha"
          ? "Senha incorreta, senha vazia ou arquivo inválido. Digite a senha no campo de backup."
          : "Arquivo de backup inválido.");
      }
      ev.target.value = "";
    };
    if (file.size > 2 * 1024 * 1024) { backupErro("Arquivo maior que 2 MB. Nada foi importado."); ev.target.value = ""; return; }
    reader.readAsText(file);
  });

  $("discreetBtn").addEventListener("click", function () {
    discreet = !discreet;
    document.body.classList.toggle("discreto", discreet);
    this.textContent = discreet ? "Mostrar dados" : "Modo discreto";
    this.classList.toggle("on", discreet);
    document.title = discreet ? "Notas" : "Diário";
  });

  $("bannerClose").addEventListener("click", function () {
    bannerDismissed = true;
    $("banner").hidden = true;
  });

  function renderSettings() {
    $("pinStatus").textContent = cfg.pinHash ? "· PIN ativo" : "· sem PIN";
    $("pinCurrentWrap").hidden = !cfg.pinHash;
    $("pinRemove").hidden = !cfg.pinHash;
    $("lockBtn").hidden = !cfg.pinHash;
    $("reminderDays").value = cfg.reminderDays || 0;
    $("autoLockMin").value = cfg.autoLockMin != null ? cfg.autoLockMin : 5;
    renderSettingsExtra();
  }
  function settingsMsg(msg, isError) {
    $("settingsMsg").textContent = msg;
    $("settingsMsg").className = "notice" + (isError ? " error" : "");
  }
  $("settingsBtn").addEventListener("click", function () {
    var card = $("settingsCard");
    card.hidden = !card.hidden;
    this.setAttribute("aria-expanded", String(!card.hidden));
    if (!card.hidden) {
      renderSettings();
      // o cartão fica depois de vários blocos: leva a tela até ele e move o foco para o título
      var tit = $("settings-title");
      if (tit) tit.setAttribute("tabindex", "-1");
      if (card.scrollIntoView) card.scrollIntoView({ block: "start", behavior: "smooth" });
      try { if (window.frameElement && window.frameElement.scrollIntoView) window.frameElement.scrollIntoView({ block: "start", behavior: "smooth" }); } catch (e) {}
      if (tit) tit.focus();
    }
  });

    $("pinSave").addEventListener("click", function () {
    var np = $("pinNew").value.trim();
    if (!/^\d{6,8}$/.test(np)) return settingsMsg("O PIN deve ter de 6 a 8 números.", true);
    function gravar() {
      var salt = Math.random().toString(36).slice(2, 10) + Math.random().toString(36).slice(2, 10);
      hashPinV2(salt, np).then(function (h) {
        cfg.pinSalt = salt; cfg.pinHash = h; cfg.pinV = 2; saveCfg();
        $("pinNew").value = ""; $("pinCurrent").value = ""; renderSettings(); settingsMsg("PIN salvo.");
      }, function () { settingsMsg("Este navegador não permite proteger o diário com PIN (criptografia indisponível).", true); });
    }
    if (!cfg.pinHash) return gravar();
    checkPin($("pinCurrent").value, function (ok, espera) {
      if (!ok) return settingsMsg(msgEspera(espera) === "PIN incorreto." ? "PIN atual incorreto." : msgEspera(espera), true);
      gravar();
    });
  });
  $("pinRemove").addEventListener("click", function () {
    if (!cfg.pinHash) return;
    checkPin($("pinCurrent").value, function (ok, espera) {
      if (!ok) return settingsMsg(msgEspera(espera) === "PIN incorreto." ? "PIN atual incorreto." : msgEspera(espera), true);
      delete cfg.pinHash; delete cfg.pinSalt; delete cfg.pinV;
      saveCfg(); $("pinCurrent").value = ""; renderSettings(); settingsMsg("PIN removido.");
    });
  });
  $("reminderSave").addEventListener("click", function () {
    var v = parseInt($("reminderDays").value, 10);
    if (isNaN(v) || v < 0 || v > 365) return settingsMsg("Informe um número de 0 a 365.", true);
    cfg.reminderDays = v;
    saveCfg();
    bannerDismissed = false;
    renderAll();
    settingsMsg(v ? "Lembrete salvo." : "Lembrete desligado.");
  });

  function lockApp() {
    if (!cfg.pinHash) return;
    $("lock").hidden = false;
    $("unlockPin").value = "";
    $("unlockMsg").textContent = "";
    $("unlockPin").focus();
  }
  $("lockBtn").addEventListener("click", lockApp);
  $("unlockForm").addEventListener("submit", function (ev) {
     ev.preventDefault();
     checkPin($("unlockPin").value, function (ok, espera) {
       if (ok) { $("lock").hidden = true; $("unlockMsg").textContent = ""; lastActivity = Date.now(); }
       else { $("unlockMsg").textContent = msgEspera(espera); $("unlockPin").value = ""; }
     });
   });

  $("ideaAdd").addEventListener("click", function () {
    var t = $("ideaInput").value.trim();
    if (!t) return;
    cfg.ideas = cfg.ideas || [];
    cfg.ideas.push(t);
    saveCfg();
    $("ideaInput").value = "";
    renderIdeas();
  });

  $("themeSel").addEventListener("change", function () { cfg.theme = this.value; saveCfg(); renderAll(); });
  $("paletteSel").addEventListener("change", function () { cfg.palette = this.value; saveCfg(); renderAll(); });
  $("textSel").addEventListener("change", function () { cfg.textSize = this.value; saveCfg(); renderAll(); });
  $("contrastChk").addEventListener("change", function () { cfg.contrast = this.checked; saveCfg(); renderAll(); });

  $("goalSave").addEventListener("click", function () {
    var v = parseInt($("goalDays").value, 10);
    if (isNaN(v) || v < 0 || v > 14) return settingsMsg("Informe uma meta de 0 a 14.", true);
    cfg.goal = v;
    saveCfg();
    renderAll();
    settingsMsg(v ? "Meta salva." : "Meta desligada.");
  });

  $("backupSave").addEventListener("click", function () {
    var v = parseInt($("backupDays").value, 10);
    if (isNaN(v) || v < 0 || v > 365) return settingsMsg("Informe um número de 0 a 365.", true);
    cfg.backupDays = v;
    backupDismissed = false;
    saveCfg();
    renderAll();
    settingsMsg(v ? "Lembrete de backup salvo." : "Lembrete de backup desligado.");
  });

  $("bannerBackupClose").addEventListener("click", function () {
    backupDismissed = true;
    renderBackupBanner();
  });


  function bytesToB64(bytes) {
    var s = "";
    for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
    return btoa(s);
  }
  function b64ToBytes(b64) {
    var s = atob(b64), out = new Uint8Array(s.length);
    for (var i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  }
  function deriveKey(pass, salt) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey("raw", enc.encode(pass), "PBKDF2", false, ["deriveKey"])
      .then(function (base) {
        return crypto.subtle.deriveKey(
          { name: "PBKDF2", salt: salt, iterations: 200000, hash: "SHA-256" },
          base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
      });
  }
  function cryptoAvailable() {
    return !!(window.crypto && crypto.subtle && window.TextEncoder);
  }
  function validaLancamento(x) {
    if (!x || typeof x !== "object") return false;
    if (typeof x.id !== "string" || !x.id) return false;
    if (typeof x.date !== "string" || !x.date) return false;
    if (typeof x.time !== "string" || !x.time) return false;
    if (x.history !== undefined) {
      if (!Array.isArray(x.history)) return false;
      x.history = x.history.filter(function (h) {
        return h && typeof h === "object" && typeof h.at === "string" && Array.isArray(h.campos);
      });
    }
    return true;
  }
  function normalizaBackup(p) {
    if (Array.isArray(p)) return { lan: p, lix: [] };
    if (p && Array.isArray(p.lancamentos)) return { lan: p.lancamentos, lix: Array.isArray(p.lixeira) ? p.lixeira : [] };
    throw new Error("formato");
  }
  function decryptBackup(obj) {
    var pass = $("backupPass").value;
    if (!pass) return Promise.reject(new Error("senha"));
    return deriveKey(pass, b64ToBytes(obj.salt)).then(function (key) {
      return crypto.subtle.decrypt({ name: "AES-GCM", iv: b64ToBytes(obj.iv) }, key, b64ToBytes(obj.dados));
    }).then(function (pt) {
      return JSON.parse(new TextDecoder().decode(pt));
    }, function () {
      throw new Error("senha");
    });
  }

  $("exportEnc").addEventListener("click", function () {
    var pass = $("backupPass").value;
    if (pass.length < 10) return backupErro("Use uma senha com pelo menos 10 caracteres para o backup cifrado.");
    if (!cryptoAvailable()) return backupErro("Este navegador não permite backup cifrado. Use o backup comum.");
    var salt = crypto.getRandomValues(new Uint8Array(16));
    var iv = crypto.getRandomValues(new Uint8Array(12));
      backupMsg("Criptografando, aguarde…", false);
        var data = new TextEncoder().encode(JSON.stringify({ formato: "diario-backup-v2", lancamentos: entries, lixeira: trash }));
    deriveKey(pass, salt).then(function (key) {
      return crypto.subtle.encrypt({ name: "AES-GCM", iv: iv }, key, data);
    }).then(function (ct) {
      var out = {
        formato: "diario-cifrado-v1",
        salt: bytesToB64(salt),
        iv: bytesToB64(iv),
        dados: bytesToB64(new Uint8Array(ct))
      };
      downloadBlob(new Blob([JSON.stringify(out)], { type: "application/json" }),
        "diario-cifrado-" + todayStr() + ".json");
      cfg.lastBackup = todayStr();
    backupMsg("Backup cifrado gerado.", false);
      saveCfg();
      $("backupPass").value = "";
      clearError();
      renderAll();
    }).catch(function () {
      showError("Não foi possível criar o backup cifrado.");
    });
  });

  ["advLocal", "advDurMin", "advDurMax", "advMoodMin", "advMoodMax", "advTimeFrom", "advTimeTo", "detailFilter", "multiDayOnly"].forEach(function (id) {
    $(id).addEventListener("input", renderAll);
    $(id).addEventListener("change", renderAll);
  });

  $("semanaModo").addEventListener("change", renderAll);
  ["semanaMes", "semanaAno"].forEach(function (id) {
    $(id).addEventListener("input", renderAll);
    $(id).addEventListener("change", renderAll);
  });
  $("semanaMes").value = ymd(new Date()).slice(0, 7);
  $("semanaAno").value = String(new Date().getFullYear());

  $("bgPicker").addEventListener("input", function () {
    cfg.bg = this.value;
    saveCfg();
    applyBackground();
  });
  $("bgPicker").addEventListener("change", renderAll);
  $("fgPicker").addEventListener("input", function () {
    cfg.fg = this.value;
    saveCfg();
    applyBackground();
  });
  $("fgPicker").addEventListener("change", renderAll);
  $("fgReset").addEventListener("click", function () {
    cfg.fg = null;
    saveCfg();
    renderAll();
  });
  $("bgReset").addEventListener("click", function () {
    cfg.bg = null;
    saveCfg();
    renderAll();
  });

  $("advClear").addEventListener("click", function () {
    ["advLocal", "advDurMin", "advDurMax", "advMoodMin", "advMoodMax", "advTimeFrom", "advTimeTo"].forEach(function (id) {
      $(id).value = "";
    });
    renderAll();
  });

  $("emptyTrash").addEventListener("click", function () {
    askConfirm("Apagar definitivamente os itens da lixeira?", function (ok) {
      if (!ok) return;
      trash = [];
      saveTrash();
      renderAll();
      announce("Lixeira esvaziada.");
    });
  });

  $("detailChk").addEventListener("change", function () {
    cfg.detailed = this.checked;
    saveCfg();
    renderAll();
  });

  $("autoLockMin").addEventListener("change", function () {
    var v = parseInt(this.value, 10);
    cfg.autoLockMin = isNaN(v) || v < 0 ? 0 : Math.min(v, 120);
    saveCfg();
  });

  var lastActivity = Date.now();
  ["pointerdown", "keydown", "touchstart", "scroll"].forEach(function (ev) {
    document.addEventListener(ev, function () { lastActivity = Date.now(); }, { passive: true });
  });
  document.addEventListener("visibilitychange", function () {
    if (document.hidden && cfg.pinHash) lockApp();
  });
  setInterval(function () {
    var min = cfg.autoLockMin != null ? cfg.autoLockMin : 5;
    if (cfg.pinHash && min > 0 && $("lock").hidden && Date.now() - lastActivity > min * 60000) lockApp();
  }, 15000);

  load();
  renderSettings();
  renderAll();
  if (cfg.pinHash) lockApp();
  /* Sincronização entre aparelhos: quando o painel grava dados novos no armazenamento, o Diário relê e redesenha */
  window.addEventListener("storage", function (e) {
    if (!e || !e.key) return;
    if (e.key !== KEY && e.key !== CFG_KEY && e.key !== TRASH_KEY) return;
    var antes = JSON.stringify([entries, cfg, trash]);
    load();
    if (JSON.stringify([entries, cfg, trash]) !== antes) renderAll();
  });
   window.addEventListener("storage", function (e) {
    if (e.key === KEY || e.key === TRASH_KEY || e.key === CFG_KEY) { load(); renderSettings(); renderAll(); }
  });
})();
