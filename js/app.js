/* ============================================================
   TMM · Banco de preguntas — lógica de la aplicación
   ============================================================ */
(() => {
  "use strict";

  const $ = (sel) => document.querySelector(sel);
  const LETTERS = { a: "A", b: "B", c: "C", d: "D", e: "E" };
  const STORE_KEY = "tmm_progreso_v1";

  // --- Estado ---
  const state = {
    meta: null,
    all: [],          // todas las preguntas
    view: [],         // preguntas filtradas (y barajadas)
    idx: 0,           // posición actual en view
    answered: {},     // { id: "a" }  -> respuesta marcada por el usuario
  };

  // --- Persistencia ligera (tolerante a fallos) ---
  const store = {
    load() {
      try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
      catch { return {}; }
    },
    save() {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(state.answered)); }
      catch { /* file:// o modo privado: seguimos en memoria */ }
    },
    clear() { try { localStorage.removeItem(STORE_KEY); } catch {} },
  };

  // --- Arranque ---
  async function init() {
    try {
      const res = await fetch("./data/preguntas.json", { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      state.meta = data.meta;
      state.all = data.preguntas;
      state.answered = store.load();
    } catch (err) {
      showState(
        "No se pudo cargar el banco de preguntas.<br>" +
        "Si lo abres con doble clic (file://) el navegador bloquea la carga del JSON. " +
        "Súbelo a GitHub Pages, o ejecútalo en local con: <code>python3 -m http.server</code> " +
        "y abre <code>http://localhost:8000</code>."
      );
      $("#card").hidden = true;
      return;
    }

    buildFilters();
    bindEvents();
    applyFilters();
  }

  // --- Filtros ---
  function buildFilters() {
    const temaSel = $("#f-tema");
    Object.entries(state.meta.temas).forEach(([num, nombre]) => {
      const o = document.createElement("option");
      o.value = num;
      o.textContent = `${num} · ${nombre}`;
      temaSel.appendChild(o);
    });

    const fuenteSel = $("#f-fuente");
    [...new Set(state.all.map((p) => p.fuente))].forEach((f) => {
      const o = document.createElement("option");
      o.value = f; o.textContent = f;
      fuenteSel.appendChild(o);
    });
  }

  function applyFilters() {
    const tema = $("#f-tema").value;
    const fuente = $("#f-fuente").value;
    const dif = $("#f-dif").value;

    let list = state.all.filter((p) =>
      (!tema || String(p.tema) === tema) &&
      (!fuente || p.fuente === fuente) &&
      (!dif || p.dificultad === dif)
    );

    if ($("#f-shuffle").checked) list = shuffle(list);

    state.view = list;
    state.idx = 0;
    $("#stat-total").textContent = list.length;
    refreshHits();

    if (list.length === 0) {
      $("#card").hidden = true;
      showState("No hay preguntas con esos filtros. Prueba a ampliarlos.");
    } else {
      clearState();
      render();
    }
  }

  // --- Render de la pregunta actual ---
  function render() {
    const q = state.view[state.idx];
    $("#card").hidden = false;

    // metadatos
    const temaNombre = state.meta.temas[String(q.tema)] || ("Tema " + q.tema);
    $("#meta").innerHTML =
      `<span class="chip tema">Tema ${q.tema} · ${temaNombre}</span>` +
      `<span class="chip">${escapeHtml(q.fuente)}</span>` +
      `<span class="chip dif-${q.dificultad}">${q.dificultad}</span>` +
      `<span class="chip">${q.id}</span>`;

    $("#enunciado").textContent = q.enunciado;

    // figura: ruta explícita o convención images/<id>.png; se oculta si no existe
    const fig = $("#figure");
    const img = $("#fig-img");
    const src = q.imagen || `./images/${q.id}.png`;
    fig.hidden = true;
    img.onload = () => { fig.hidden = false; };
    img.onerror = () => { fig.hidden = true; };
    img.alt = "Figura de la pregunta " + q.id;
    img.src = src;
    $("#fig-cap").textContent = "Figura · " + q.id;

    // opciones
    const ul = $("#options");
    ul.innerHTML = "";
    q.opciones.forEach((op) => {
      const li = document.createElement("li");
      li.className = "opt";
      li.dataset.opt = op.id;
      li.setAttribute("role", "option");
      li.tabIndex = 0;
      li.innerHTML =
        `<span class="pivot">${LETTERS[op.id] || op.id.toUpperCase()}</span>` +
        `<span class="opt-text">${escapeHtml(op.texto)}</span>`;
      li.addEventListener("click", () => answer(op.id));
      li.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); answer(op.id); }
      });
      ul.appendChild(li);
    });

    $("#feedback").hidden = true;

    // si ya estaba respondida, mostrar el resultado
    if (state.answered[q.id]) lockAndReveal(q, state.answered[q.id]);

    // posición y progreso
    $("#stat-pos").textContent = `${state.idx + 1}/${state.view.length}`;
    $("#progress-fill").style.width =
      `${((state.idx + 1) / state.view.length) * 100}%`;
    $("#btn-prev").disabled = state.idx === 0;
    $("#btn-next").disabled = state.idx === state.view.length - 1;
  }

  // --- Responder ---
  function answer(optId) {
    const q = state.view[state.idx];
    if (state.answered[q.id]) return;        // ya respondida
    state.answered[q.id] = optId;
    store.save();
    lockAndReveal(q, optId);
    refreshHits();
  }

  function lockAndReveal(q, chosen) {
    const correct = q.correcta;
    document.querySelectorAll("#options .opt").forEach((li) => {
      const id = li.dataset.opt;
      li.classList.add("locked");
      if (id === correct) li.classList.add("correct");
      else if (id === chosen) li.classList.add("wrong");
      else li.classList.add("dim");
    });

    const fb = $("#feedback");
    const ok = chosen === correct;
    fb.hidden = false;
    fb.className = "feedback " + (ok ? "ok" : "no");
    $("#verdict").textContent = ok
      ? "✓ Correcto"
      : `✗ Incorrecto — la respuesta correcta es ${LETTERS[correct] || correct.toUpperCase()}`;
    $("#explain").textContent = q.explicacion || "";
  }

  function refreshHits() {
    let hits = 0;
    state.view.forEach((q) => {
      if (state.answered[q.id] && state.answered[q.id] === q.correcta) hits++;
    });
    $("#stat-hits").textContent = hits;
  }

  // --- Navegación ---
  function go(delta) {
    const n = state.idx + delta;
    if (n < 0 || n >= state.view.length) return;
    state.idx = n;
    render();
  }

  function reset() {
    state.answered = {};
    store.clear();
    $("#f-tema").value = ""; $("#f-fuente").value = ""; $("#f-dif").value = "";
    $("#f-shuffle").checked = false;
    applyFilters();
  }

  // --- Eventos ---
  function bindEvents() {
    $("#f-tema").addEventListener("change", applyFilters);
    $("#f-fuente").addEventListener("change", applyFilters);
    $("#f-dif").addEventListener("change", applyFilters);
    $("#f-shuffle").addEventListener("change", applyFilters);
    $("#btn-reset").addEventListener("click", reset);
    $("#btn-prev").addEventListener("click", () => go(-1));
    $("#btn-next").addEventListener("click", () => go(1));

    document.addEventListener("keydown", (e) => {
      if (e.target.matches("select, input")) return;
      const k = e.key.toLowerCase();
      if (["a", "b", "c", "d", "e"].includes(k)) answer(k);
      else if (k === "arrowright") go(1);
      else if (k === "arrowleft") go(-1);
    });
  }

  // --- Utilidades ---
  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function showState(html) { const el = $("#state-msg"); el.innerHTML = html; }
  function clearState() { $("#state-msg").innerHTML = ""; }

  document.addEventListener("DOMContentLoaded", init);
})();
