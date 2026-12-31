import { race, setRace, radar } from "./circuit";
import {
  floorState,
  person,
  board,
  toggleBarrier,
  nearestBarrier,
  aisleAt,
} from "./floor";
import { secured, barriers } from "./store";
import { controls, rest } from "./dynamics";
import { fallen } from "./impact";
import { rubber } from "./rubber";
import { cart, spill } from "./events";
import "@fontsource-variable/inter";
import "./style.css";
import {
  t,
  step,
  reset,
  keys,
  items,
  at,
  spawn,
  supply,
  clearWrecks,
  sandbox,
  drop,
  clamp,
  rad,
} from "./sim";
import { aisles, startPose, racks, slots, zones } from "./map";
import { goods, width } from "./products";
import { view, render, renderer } from "./view";
import { sound, tone, engine, impact } from "./audio";
import { body } from "./truck";
import { scene } from "./art";
import * as T from "three";
const ui = document.querySelector("main")!,
  get = (id: string) => document.getElementById(id)!;
const icons = [
  "M6 4L20 12 6 20Z",
  "M12 2L22 7 12 12 2 7Z M2 7V17L12 22 22 17V7 M12 12V22",
  "M20 15A9 9 0 0 1 9 3A9 9 0 1 0 20 15Z",
  "M7 3H17V9A5 5 0 0 1 7 9Z M7 5H3Q3 12 8 11 M17 5H21Q21 12 16 11 M12 14V20 M7 21H17",
  "M3 6H8M12 6H21M3 17H13M17 17H21M8 3V9H12V3ZM13 14V20H17V14Z",
];
const icon = (i: number) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="' +
  icons[i] +
  '"/></svg>';
const pref = {
  sound: 0.38,
  opacity: 0.85,
  quality: "PIXEL",
  real: false,
  best: 0,
  total: 0,
  ...JSON.parse(localStorage.casto || "{}"),
};
function save() {
  localStorage.casto = JSON.stringify(pref);
  view.quality = pref.quality;
  t.real = pref.real;
}
save();
let mode = "",
  paused = true,
  debug = false,
  minutes = 405,
  end = 900,
  score = 0,
  task = "",
  hint = "",
  timeout = 0,
  hold = 0,
  stage = 0,
  radio = 0;
let source: (typeof items)[number] | undefined,
  dest: (typeof slots)[number] | undefined;
const clock = () =>
  [Math.floor(minutes / 60) % 24, Math.floor(minutes % 60)]
    .map((n) => ("0" + n).slice(-2))
    .join(":");
const marker = new T.Mesh(
  new T.ConeGeometry(0.21, 0.36, 5),
  new T.MeshBasicMaterial({
    color: 0xffcb00,
    depthTest: false,
    transparent: true,
  }),
);
marker.rotation.x = Math.PI;
marker.renderOrder = 10;
scene.add(marker);
function message(s: string) {
  hint = s;
  timeout = performance.now() + 2400;
}
function button(label: string, fn: () => void, i = -1) {
  let b = document.createElement("button");
  b.innerHTML = (i >= 0 ? icon(i) : "") + label + "<span>›</span>";
  if (i === 0) b.className = "primary";
  b.onclick = () => {
    sound();
    tone(720, 0.07);
    fn();
  };
  ui.querySelector("article,.nav")!.append(b);
}
function home() {
  setRace(false);
  mode = "";
  paused = true;
  keys.clear();
  reset();
  body.position.set(0, 0, 0);
  view.light = false;
  ui.innerHTML =
    '<div class="home"><div class="tag">GLIWICE &nbsp; / &nbsp; EUROPA CENTRALNA</div><div class="brand">CASTO</div><div class="sub">FORKLIFT SIMULATOR</div><div class="nav"></div><footer>NØBODYLAB</footer></div>';
  button("Rozpocznij zmianę", shifts, 0);
  button("Plac driftowy", () => start("Drift"), 3);
  ui.querySelector(".nav button:last-child")!.classList.add("raceBtn");
  button("Sandbox", () => start("Sandbox"), 1);
  button("Nocka", () => start("Nocka", 1260, 1800), 2);
  button("Wyzwania", challenges, 3);
  button("Ustawienia", settings, 4);
}
function panel(title: string, html = "") {
  paused = true;
  keys.clear();
  ui.innerHTML =
    '<div class="overlay"><article><h2>' +
    title +
    "</h2>" +
    html +
    "</article></div>";
}
function shifts() {
  panel("Wybierz zmianę");
  [
    "Poranna　06:45 – 15:00",
    "Popołudniowa　12:45 – 21:00",
    "Niedziela handlowa　10:00 – 18:00",
  ].forEach((s, i) =>
    button(s, () => start("Zmiana", [405, 765, 600][i], [900, 1260, 1080][i])),
  );
  button("Wróć", home);
}
function challenges() {
  panel("Wyzwania");
  [
    "Zapas z wysokości",
    "Transport OSB",
    "Parkowanie",
    "Piętrowanie europalet",
    "Precyzyjne wydanie",
  ].forEach((s, i) =>
    button(s, () => {
      stage = i;
      start("Wyzwania");
    }),
  );
  button("Wróć", home);
}
function settings() {
  panel(
    "Ustawienia",
    ["quality", "real", "sound", "opacity"]
      .map(
        (k, i) =>
          "<label>" +
          ["Grafika", "Fizyka", "Głośność", "Widoczność przycisków"][i] +
          (i < 2
            ? '<select id="' +
              k +
              '">' +
              (i
                ? ["ASSIST", "REALISTIC"]
                : ["PIXEL", "AUTO", "LOW", "MEDIUM", "HIGH"]
              )
                .map((v) => "<option>" + v + "</option>")
                .join("") +
              "</select>"
            : '<input id="' +
              k +
              '" type="range" min="' +
              (i === 3 ? 0.2 : 0) +
              '" max="1" step=".01">') +
          "</label>",
      )
      .join(""),
  );
  for (let k of ["quality", "real", "sound", "opacity"]) {
    let el = get(k) as HTMLInputElement;
    el.value = k === "real" ? (t.real ? "REALISTIC" : "ASSIST") : pref[k];
    el.oninput = () => {
      pref[k] =
        k === "real"
          ? el.value === "REALISTIC"
          : k === "quality"
            ? el.value
            : +el.value;
      save();
    };
  }
  button("Wróć", () => (mode ? pause() : home()));
}
function start(m: string, from = 405, to = 900) {
  if (m !== "Wyzwania") stage = 0;
  mode = m;
  setRace(m === "Drift");
  sandbox.chaos = false;
  score = 0;
  minutes = from;
  end = to;
  radio = from + 65;
  reset();
  floorState.night = m === "Nocka" || race.active;
  if (race.active) {
    Object.assign(t, race.spawn);
    race.best = Number(localStorage.freestyle58) || 0;
    message(
      matchMedia("(pointer:coarse)").matches
        ? "Gaz + skręt + hamulec = bączek"
        : "W + A / D • drift   + spacja • bączek",
    );
  }
  Object.assign(view, {
    orbit: 0,
    zoom: 1,
    pitch: 0.6,
    light: m === "Nocka",
  });
  assign();
  hud();
}
function assign() {
  source = undefined;
  dest = undefined;
  task = "Swobodna jazda • TAB — terminal";
  if (race.active) {
    task = "DRIFT 58";
    return;
  }
  if (mode === "Sandbox") {
    task = "P • Ładunki";
    return;
  }
  if (mode === "Wyzwania" && stage === 2) {
    task = "Zaparkuj prosto w strefie Parking";
    return;
  }
  if (mode === "Wyzwania" && stage !== 0) {
    source = items.find(
      (p) =>
        (p.z === 27 || (stage === 1 && p.z === 28.6)) &&
        p.i === (stage === 1 ? 4 : stage === 3 ? 13 : 0),
    );
    task =
      stage === 3
        ? "Ułóż pierwszą europaletę na drugiej"
        : "Przewieź " + goods[source!.i][0] + " do strefy Wydanie";
    return;
  }
  if (mode === "Nocka") {
    source = items.find((p) => p.x === -8 && p.z >= 27);
    if (!source) source = spawn(score % 2 ? 1 : 2, -8, 27);
    dest =
      slots.find((s) => !at(s) && s.rack.id === 58) ||
      slots.find((s) => !at(s));
  } else {
    let choices = slots.filter(
      (s) =>
        s.y > 1.65 &&
        at(s) &&
        slots.some((d) => d.x === s.x && d.z === s.z && d.y === 1.65 && !at(d)),
    );
    let s =
      choices.find((s) => s.addr === "58-04-3") ||
      choices[Math.floor(Math.random() * choices.length)];
    if (s) {
      source = at(s);
      dest = slots.find((d) => s.x === d.x && s.z === d.z && d.y === 1.65);
    }
  }
  if (!source || !dest) {
    finish();
    return;
  }
  task =
    goods[source.i][0] +
    "　" +
    (slots.find((s) => at(s) === source)?.addr || "Dostawa") +
    " → " +
    dest.addr;
}
function finish() {
  setRace(false);
  mode = "";
  body.position.set(0, 0, 0);
  pref.best = Math.max(score, pref.best);
  save();
  panel(
    "Podsumowanie",
    "<p>" +
      score +
      " pkt • Rekord " +
      pref.best +
      " pkt<br>Trasa " +
      Math.round(t.distance) +
      " m • Uszkodzenia " +
      t.damage +
      "<br>Ukończone zadania łącznie " +
      pref.total +
      "</p>",
  );
  button("Menu główne", home);
}
function check() {
  if (mode === "Sandbox" || race.active) return;
  minutes += dt * 1.5;
  if (minutes >= end) {
    finish();
    return;
  }
  if (radio >= 0 && minutes > radio) {
    radio += 65;
    tone(530);
    let n = Math.floor(minutes / 65) % 4;
    cart.visible = n === 1 && Math.hypot(t.x + 1, t.z) > 3;
    spill.visible = n === 2;
    message(
      [
        "Radiowęzeł • Kto zostawił drabinę przy kawie?",
        "Wózek na środku hali. Znowu!",
        "Uwaga na rozsypany cement",
        "Pilne wydanie • Klient już czeka",
      ][n],
    );
  }
  if (end - minutes < 5 && radio !== -1) {
    radio = -1;
    if (!items.some((p) => p.x === -8 && p.z === 27)) spawn(1, -8, 27);
    message("Jeszcze jedna dostawa przed zamknięciem!");
  }
  let parking = mode === "Wyzwania" && stage === 2;
  let goal = dest || {
    x: stage === 3 ? -4 : 8,
    z: stage === 3 ? 28.6 : 27,
    y: stage === 3 ? 0.17 : 0,
  };
  let pos = parking
    ? { x: 0, z: 27, y: 0 }
    : source && source !== t.load
      ? source
      : goal;
  marker.position.set(
    pos.x,
    pos.y + (pos === source ? source!.h + 0.4 : 0.5),
    pos.z,
  );
  let win = parking
    ? Math.hypot(t.x, t.z - 27) < 0.75 &&
      Math.abs(t.v) < 0.03 &&
      Math.abs(Math.sin(t.a)) < 0.12
    : source &&
      source !== t.load &&
      Math.hypot(source.x - goal.x, source.z - goal.z) <
        (stage === 4 ? 0.14 : 0.41) &&
      Math.abs(source.y - goal.y) < 0.04;
  if (win) {
    score += source?.broken ? 30 : 100;
    pref.total++;
    save();
    tone(1100, 0.4);
    message("Zadanie wykonane");
    if (mode === "Wyzwania") finish();
    else assign();
  }
}
function pause() {
  panel("Pauza", "<p>" + task + "</p>");
  button("Wznów", hud, 0);
  if (race.active) button("Restart placu", () => start("Drift"));
  else button("Sterowanie i terminal", terminal);
  button("Ustawienia", settings);
  button("Menu główne", home);
}
function terminal() {
  panel(
    "Terminal • " + score + " pkt",
    "<p>" +
      task +
      "</p><p>F wysiądź lub wsiądź • G barierka przy wejściu • Zamknij oba końce pustej alejki przed pracą na wysokości.<br>W/S jazda • A/D skręt • X prostowanie • Spacja hamulec • przy szybkim skręcie krótko hamuj, żeby zarzucić tyłem • 1–9 gaz 10–90%, 0 pełny gaz • W + Spacja lub gaz + hamulec — palenie gumy<br>↑ ↓ wysokość • ← → przesuw • Q/E pochylenie • Shift / ± wolny podjazd i precyzja • Obracaj kierownicę, przesuń palec w dół na gazie, żeby go ująć<br>H klakson • L światła • B kogut • M mapa • R przytrzymaj, aby wrócić</p><p>Ćwiczenie 58-04-3 — skręć D do 90°, podnieś widły do 5,04 m. Podjedź powoli, aż zobaczysz „Podnieś”. Unieś o 15 cm, wycofaj i opuść na poziom 1.</p><p>Rekord " +
      pref.best +
      " pkt • " +
      (pref.total ? "★ Pierwsze wydanie" : "☆ Pierwsze wydanie") +
      "</p>",
  );
  if (fallen.size)
    button("Wezwij ekipę • napraw regały", () => {
      fallen.clear();
      t.crash = 0;
      hud();
    });
  button("Wróć", hud, 0);
  if (mode === "Sandbox") {
    ui.querySelector("article")!.insertAdjacentHTML(
      "beforeend",
      '<select id="goods">' +
        goods.map(([n]) => "<option>" + n + "</option>").join("") +
        "</select>",
    );
    button("Dodaj w strefie dostaw", () => {
      let z = [25.9, 27.2, 28.6].find(
        (z) => !items.some((p) => Math.hypot(p.x + 8, p.z - z) < 1.15),
      );
      if (z) spawn((get("goods") as HTMLSelectElement).selectedIndex, -8, z);
      message(z ? "Dodano paletę" : "Brak miejsca w dostawach");
      hud();
    });
    button("Reset mapy", () => start(mode));
  }
  button("Odłóż / upuść ładunek", () => {
    drop();
    hud();
  });
}
function map() {
  const who = floorState.walking ? person : t;
  const X = (x: number) => ((x + 48) / 59) * 100,
    Y = (z: number) => ((z + 46) / 108) * 100;
  const label = (x: number, z: number, name: string) =>
    `<strong style="left:${X(x)}%;top:${Y(z)}%">${name}</strong>`;
  const html =
    racks
      .map(
        (r) =>
          `<i style="left:${X(r.x - r.depth / 2)}%;width:${(r.depth / 59) * 100}%;top:${Y(r.z - r.half - (r.dir > 0 ? r.cap : 0))}%;height:${((r.half * 2 + r.cap) / 108) * 100}%"></i>`,
      )
      .join("") +
    aisles
      .map((a) => label(a.left + a.gap / 2, a.dir * 6, String(a.id)))
      .join("") +
    barriers
      .filter((b) => b.rail.visible)
      .map((b) => label(b.x, b.z, "⛔"))
      .join("") +
    label(-18, -39, "MAGAZYN") +
    label(7, -27, "Stolarnia") +
    label(-35, -14, "Sklep") +
    label(-37, 14, "Kasy") +
    label(-3, 30, "Kasa • Brama") +
    label(-17, 48, "PARKING") +
    label(4, 38, "Kamil") +
    `<b style="left:${X(who.x)}%;top:${Y(who.z)}%">●</b>`;
  panel(
    "Plan sklepu",
    '<div class="map">' +
      html +
      "</div><p>Za 55 • stolarnia i brama magazynu<br>Przy 58 • kasa i wyjazd na parking<br>Palarnia • na zewnątrz przy bramie<br>Strefy od lewej • " +
      zones.map((z) => z[0]).join(" · ") +
      "</p>",
  );
  button("Wróć", hud);
}
function cargo() {
  panel(
    "Palety • sandbox",
    "<p>Wybierz towar na widły. Unieś i zrzuć klawiszem Z. W trybie demolki BHP nie zatrzymuje jazdy, a regały łatwiej przewrócić. Zdobądź 100 pkt za regał i 1 pkt za każdy kJ energii upadku.</p>",
  );
  const sheet = ui.querySelector("article")!;
  sheet.classList.add("cargo");
  if (t.load)
    button(
      "Zrzuć • " + goods[t.load.i][0],
      () => {
        drop();
        hud();
      },
      0,
    );
  else
    for (const i of [17, 18, 19, 20, 21, 13]) {
      const [name, kg, color] = goods[i];
      button(
        '<i style="background:#' +
          color.toString(16).padStart(6, "0") +
          '"></i>' +
          name +
          "<small>" +
          kg +
          " kg · " +
          width(i).toFixed(2) +
          " m</small>",
        () => {
          const result = supply(i);
          hud();
          message(result);
        },
      );
    }
  button("Posprzątaj zniszczenia", () => {
    clearWrecks();
    hud();
  });
  button("Demolka • " + (sandbox.chaos ? "WŁ." : "WYŁ."), () => {
    sandbox.chaos = !sandbox.chaos;
    if (sandbox.chaos) t.warning = 0;
    cargo();
  });
  button("Wróć", hud);
}
function action(k: string) {
  if (k === "Escape") {
    if (mode) paused ? hud() : pause();
    return;
  }
  if (!mode) return;
  if (
    race.active &&
    [
      "KeyM",
      "KeyG",
      "KeyF",
      "Tab",
      "ArrowUp",
      "ArrowLeft",
      "ArrowRight",
      "ArrowDown",
      "KeyE",
      "KeyQ",
    ].includes(k)
  )
    return;
  if (mode === "Sandbox" && k === "KeyP") {
    paused ? hud() : cargo();
    return;
  }
  if (mode === "Sandbox" && k === "KeyZ" && !paused && !floorState.walking) {
    drop();
    return;
  }
  if (k === "Tab" || k === "KeyM") {
    paused ? hud() : k === "Tab" ? terminal() : map();
    return;
  }
  if (paused) return;
  if (k === "KeyF") {
    const before = floorState.walking,
      result = board(t, items);
    if (before !== floorState.walking) {
      view.orbit = 0;
      view.zoom = 1;
      hud();
    }
    message(result);
    return;
  }
  if (k === "KeyG") {
    message(toggleBarrier(t));
    tone(530);
    return;
  }
  if (floorState.walking) {
    keys.add(k);
    return;
  }
  if (/^Digit[0-9]$/.test(k)) {
    controls.pedal = (Number(k.slice(-1)) || 10) / 10;
    message("Gaz • " + Math.round(controls.pedal * 100) + "%");
    return;
  }
  if (k === "KeyH") tone(290, 0.45);
  if (k === "KeyL") view.light = !view.light;
  if (k === "KeyB") view.flash = !view.flash;
  if (k === "F3") debug = !debug;
  keys.add(k);
}
function hud() {
  controls.held = false;
  controls.turn = 0;
  controls.pedal = 1;
  paused = false;
  keys.clear();
  hold = 0;
  ui.innerHTML =
    '<div class="bar"><div class="job" id="task"></div><button data-k="KeyF" id="board">Wysiądź</button><button data-k="KeyG" id="rail">Barierka</button><button data-k="Tab">Terminal</button><button data-k="KeyM">Mapa</button><button data-k="Escape">Ⅱ</button></div><div class="metrics"></div><div id="hint"></div><pre hidden></pre><div class="touch" style="opacity:' +
    pref.opacity +
    '">' +
    [
      "KeyA:↶ KeyX:X KeyD:↷ KeyH:H KeyL:L KeyB:B",
      "KeyQ:Q ArrowUp:↑ KeyE:E ArrowLeft:← ArrowDown:↓ ArrowRight:→",
      "ShiftLeft:± KeyS:▼ KeyR:R Space:■ KeyW:▲",
    ]
      .map(
        (a) =>
          "<div>" +
          a
            .split(" ")
            .map((b) => {
              let [k, v] = b.split(":");
              return '<button data-k="' + k + '">' + v + "</button>";
            })
            .join("") +
          "</div>",
      )
      .join("") +
    "</div>";
  if (mode === "Sandbox" && !floorState.walking) {
    get("task").outerHTML =
      '<button data-k="KeyP" id="task">P • Ładunki</button>';
  }
  get("rail").style.display = floorState.walking ? "flex" : "none";
  get("board").textContent = floorState.walking ? "F · Wsiądź" : "F · Wysiądź";
  if (floorState.walking) {
    const touch = ui.querySelector(".touch")!;
    touch.classList.add("foot");
    touch.innerHTML =
      '<div><button data-k="KeyA">←</button><button data-k="KeyW">↑</button><button data-k="KeyD">→</button><button data-k="ShiftLeft">Bieg</button><button data-k="KeyS">↓</button></div>';
  }
  if (race.active) {
    ui.querySelectorAll(
      '.bar button:not([data-k="Escape"]),.touch>div:nth-child(2)',
    ).forEach((e) => e.remove());
    ui.insertAdjacentHTML(
      "beforeend",
      '<canvas width="120" height="120" id="radar"></canvas><div id="record"></div>',
    );
  }
  const wheel = document.createElement("button");
  wheel.className = "wheel";
  wheel.innerHTML = `<svg viewBox="0 0 120 120" stroke-linejoin="round">
 <defs><linearGradient id="rim" x2="0" y2="1"><stop stop-color="#64717f"/><stop offset="1" stop-color="#242b35"/></linearGradient></defs>
 <g fill="url(#rim)" stroke="#141b24" stroke-width="3">
 <path d="M5 43 L50 49 H70 L115 43 V60 L74 68 L68 115 H52 L46 68 L5 60Z"/>
 <path fill="none" stroke-width="14" d="M60 7A53 53 0 1 1 59.99 7"/>
 <circle cx="60" cy="60" r="53" fill="none" stroke="url(#rim)" stroke-width="9"/>
 <path d="M40 53L52 39H68L80 53 74 75 60 81 46 75Z"/>
 </g><path fill="#96a9b5" d="M54 56L60 52 66 56V64L60 68 54 64Z"/><path stroke="#ffcd22" stroke-width="6" d="M60 2V13"/>
 </svg>`;
  if (!floorState.walking) ui.querySelector(".touch")!.prepend(wheel);
  wheel.onpointerdown = (e) => {
    controls.held = true;
    wheel.setPointerCapture(e.pointerId);
    const bounds = wheel.getBoundingClientRect();
    const angle = (p: PointerEvent) =>
      Math.atan2(
        p.clientY - bounds.top - bounds.height / 2,
        p.clientX - bounds.left - bounds.width / 2,
      );
    let last = angle(e);
    wheel.onpointermove = (p) => {
      const next = angle(p),
        delta = next - last;
      controls.turn = clamp(
        controls.turn + Math.atan2(Math.sin(delta), Math.cos(delta)) * 0.5,
        -Math.PI,
        Math.PI,
      );
      last = next;
    };
    wheel.onlostpointercapture = () => {
      controls.held = false;
      wheel.onpointermove = null;
    };
  };
  ui.querySelectorAll<HTMLButtonElement>("button[data-k]").forEach((b) => {
    let k = b.dataset.k!;
    b.onpointerdown = (e) => {
      b.setPointerCapture(e.pointerId);
      if (!floorState.walking && (k === "KeyW" || k === "KeyS")) {
        const rect = b.getBoundingClientRect();
        const throttle = (p: PointerEvent) => {
          controls.pedal = clamp(
            1 + (e.clientY - p.clientY) / rect.height,
            0.15,
            1,
          );
          b.style.boxShadow =
            "inset 0 -" + controls.pedal * rect.height + "px #ffc31755";
        };
        throttle(e);
        b.onpointermove = throttle;
      }
      action(k);
    };
    b.onlostpointercapture = () => {
      keys.delete(k);
      b.onpointermove = null;
      if (!floorState.walking && (k === "KeyW" || k === "KeyS")) {
        controls.pedal = 1;
        b.style.boxShadow = "";
      }
    };
  });
}
onkeydown = (e) => {
  if (["Tab", "F3", "Space"].includes(e.code)) e.preventDefault();
  if (!e.repeat) action(e.code);
};
onkeyup = (e) => keys.delete(e.code);
onblur = () => {
  keys.clear();
  if (!paused) pause();
};
const canvas = renderer.domElement,
  points = new Map<number, PointerEvent>();
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  points.set(e.pointerId, e);
};
canvas.onpointermove = (e) => {
  let p = points.get(e.pointerId);
  if (!p) return;
  let q = [...points.values()].find((x) => x !== p);
  if (q) {
    let dist = (a: PointerEvent) => Math.hypot(a.x - q.x, a.y - q.y);
    view.zoom = clamp(view.zoom + (dist(p) - dist(e)) * 0.004, 0.55, 1.55);
  } else {
    if (!floorState.walking) view.orbit += (e.x - p.x) * 0.007;
    view.pitch = clamp(view.pitch + (e.y - p.y) * 0.006, 0.1, 1.35);
  }
  points.set(e.pointerId, e);
};
canvas.onlostpointercapture = (e) => points.delete(e.pointerId);
canvas.onwheel = (e) =>
  (view.zoom = clamp(view.zoom + e.deltaY * 0.001, 0.55, 1.55));
let last = 0,
  dt = 0,
  frames = 0,
  stamp = 0,
  beep = 0,
  refresh = 0;
function loop(now: number) {
  dt = Math.min(0.22, (now - last) / 1000);
  last = now;
  frames++;
  if (now - stamp > 800) {
    view.fps = Math.round((frames * 1000) / (now - stamp));
    stamp = now;
    frames = 0;
  }
  if (!paused) {
    const incidents = fallen.size,
      points = sandbox.points,
      checks = t.inspections;
    let h = t.hit,
      p = t.placed;
    const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
    for (let j = 0; j < steps; j++) step(dt / steps);
    if (t.inspections !== checks) {
      score -= 50;
      tone(1250, 0.4);
      message("BHP • " + floorState.violation + " • −50 pkt");
    }
    if (fallen.size > incidents) {
      score += sandbox.chaos ? 100 : -100;
      impact(2);
      message(
        sandbox.chaos
          ? "Demolka • regał +100 pkt"
          : "Regał przewrócony • naprawa w terminalu • −100 pkt",
      );
    }
    hold = !floorState.walking && keys.has("KeyR") ? hold + dt : 0;
    if (hold > 1.3) {
      if (race.active) {
        start("Drift");
        requestAnimationFrame(loop);
        return;
      }
      drop();
      Object.assign(t, {
        x: startPose.x,
        z: startPose.z,
        a: 0,
        d: 0,
        h: 0.09,
        ...rest,
        v: 0,
        slip: 0,
        tilt: 0,
        shift: 0,
        battery: 100,
      });
      hold = 0;
    }
    if (sandbox.points > points) {
      const bonus = sandbox.points - points;
      score += bonus;
      message("Uderzenie • " + bonus + " kJ • +" + bonus + " pkt");
      impact(1.45);
    } else if (t.placed !== p) impact(0.65);
    if (now > beep && h !== t.hit) {
      if (h !== t.hit) impact(1);

      beep = now + 700;
    }
    check();
    if (!paused && now > refresh) {
      refresh = now + 80;
      let alley = aisles.find(
        (a) =>
          t.z * a.dir > 1.8 &&
          t.z * a.dir < 1.8 + a.cap + a.bays * a.pitch &&
          t.x > a.left &&
          t.x < a.right,
      );
      const wheel = ui.querySelector<HTMLElement>(".wheel svg")!;
      if (wheel) wheel.style.transform = "rotate(" + t.d * 2 + "rad)";
      const near = slots.find(
        (s) =>
          s.rack.id === alley?.id &&
          s.rack.side === (t.d < 0 ? -1 : 1) &&
          Math.abs(s.z - t.z) < 0.65 &&
          Math.abs(s.x - t.x) < 3 &&
          Math.abs(s.y + 0.1 - t.h) < 0.24,
      );
      get("task").textContent =
        mode === "Sandbox" && sandbox.chaos ? "P • Demolka" : task;
      get("hint").textContent = t.warning
        ? "BHP • " + floorState.violation + " • −50 pkt"
        : Math.abs(t.sideSpeed) > 0.45
          ? "DRIFT • " +
            Math.round(
              (Math.atan2(
                Math.abs(t.sideSpeed),
                Math.abs(t.v * Math.cos(t.d)),
              ) *
                180) /
                Math.PI,
            ) +
            "°"
          : Math.abs(t.slip) > 1
            ? "Poślizg • " +
              Math.round((Math.abs(t.slip) * 60) / (0.46 * Math.PI)) +
              " obr./min"
            : timeout > now
              ? hint
              : t.load
                ? goods[t.load.i][0] + " • " + t.load.kg + " kg"
                : t.ready
                  ? "Widły wsunięte • Podnieś ↑"
                  : t.hit !== h
                    ? "Przeszkoda"
                    : "";
      ui.querySelector(".metrics")!.innerHTML =
        "<b>" +
        clock() +
        "</b> " +
        (near?.addr || alley?.id || "Hala") +
        "　" +
        (t.v < 0 ? "R" : "D") +
        (keys.has("ShiftLeft")
          ? " ±"
          : controls.pedal < 1
            ? " " + Math.round(100 * controls.pedal) + "%"
            : "") +
        " " +
        Math.abs(t.v * 3.6).toFixed(1) +
        " km/h　↥ " +
        t.h.toFixed(2) +
        ' m <span class="dial" style="transform:rotate(' +
        t.d +
        'rad)">↑</span>' +
        Math.round(t.d / rad) +
        "°　▰ " +
        Math.round(t.battery) +
        "%　" +
        score +
        " pkt";
      if (floorState.walking) {
        const gate = nearestBarrier(),
          at = aisleAt(person.x, person.z);
        const distance = Math.hypot(person.x - t.x, person.z - t.z);
        get("task").textContent =
          "Pieszo • wózek " + distance.toFixed(1) + " m";
        get("rail").textContent = gate
          ? gate.rail.visible
            ? "G · Otwórz"
            : "G · Zamknij"
          : "G · Barierka";
        get("hint").textContent =
          timeout > now
            ? hint
            : gate
              ? "G • Barierka " + gate.id
              : distance < 2.6
                ? "F • Wsiądź"
                : "";
        ui.querySelector(".metrics")!.textContent = at
          ? "Alejka " +
            at.id +
            (secured(at.id) ? " • zabezpieczona" : " • otwarta")
          : "Pieszo • WASD";
      } else if (timeout < now && !t.warning && floorState.watch)
        get("hint").textContent = "BHP • kontrola w pobliżu";
      else if (!get("hint").textContent && alley && secured(alley.id))
        get("hint").textContent = "Alejka " + alley.id + " zabezpieczona";
      if (race.active) {
        if (race.best && race.best !== Number(localStorage.freestyle58))
          localStorage.freestyle58 = String(race.best);
        get("task").textContent =
          "FREE SLIDE   /   " + Math.floor(race.points) + " PKT";
        ui.querySelector(".metrics")!.textContent =
          Math.round(Math.abs(t.v) * 3.6) +
          " km/h   •   " +
          Math.round((Math.abs(race.angle) * 180) / Math.PI) +
          "°   ×" +
          Math.min(8, 1 + race.chain * 0.72).toFixed(1);
        get("record").textContent = "NAJLEPSZA SERIA  " + race.best;
        radar(get("radar") as HTMLCanvasElement, t);
        if (race.impact > 0) get("hint").textContent = "KONIEC SERII";
        else if (race.combo > 0)
          get("hint").textContent =
            (Math.abs(race.angle) > 1.37 ? "BĄCZEK" : "DRIFT") +
            "  +" +
            Math.floor(race.combo);
      }
      let pre = ui.querySelector("pre")!;
      pre.hidden = !debug;
      pre.textContent =
        view.fps +
        " FPS • " +
        renderer.info.render.calls +
        " wywołań • " +
        canvas.width +
        "×" +
        canvas.height;
    }
  }
  marker.visible = !paused && !race.active && mode !== "Sandbox";
  engine(
    paused ? 0 : t.v,
    !paused && (keys.has("ArrowUp") || keys.has("ArrowDown")),
    pref.sound,
    paused ? 0 : t.slip,
    !paused && (keys.has("KeyW") || keys.has("KeyS")),
    (t.load?.kg || 0) / 1600,
    keys.has("ArrowDown"),
    paused ? 0 : t.sideSpeed,
  );
  rubber(paused ? 0 : dt, !mode);
  render(!mode, mode === "Nocka", dt);
  requestAnimationFrame(loop);
}
home();
requestAnimationFrame(loop);
if (
  location.protocol !== "file:" &&
  "serviceWorker" in navigator &&
  import.meta.env.PROD
)
  navigator.serviceWorker.register("/casto/sw.js");
