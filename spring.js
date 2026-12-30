const T = THREE,
  $ = (s) => document.querySelector(s),
  panel = $("main"),
  card = $("article"),
  tag = $("#tag");
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(46, 1, 0.1, 230),
  renderer = new T.WebGLRenderer({ antialias: false });
document.body.append(renderer.domElement);
renderer.setPixelRatio(Math.min(1.6, devicePixelRatio));
onresize = () => {
  renderer.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
};
onresize();
const group = (parent = scene) => {
  let o = new T.Group();
  parent.add(o);
  return o;
};
const cube = new T.BoxGeometry(),
  sphere = new T.IcosahedronGeometry(1, 1),
  cone = new T.ConeGeometry(1, 1, 8),
  tube = new T.CylinderGeometry(1, 1, 1, 32),
  ring = new T.TorusGeometry(1, 0.045, 8, 48);
let mats = {};
function mesh(p, geo, c, x, y, z, a, b = a, d = a) {
  let mat = (mats[c] ??= c.startsWith("!")
    ? new T.MeshBasicMaterial({ color: c.slice(1) })
    : new T.MeshStandardMaterial({ color: c, flatShading: true }));
  let o = new T.Mesh(geo, mat);
  o.position.set(x, y, z);
  o.scale.set(a, b, d);
  p.add(o);
  return o;
}
const box = (p, ...a) => mesh(p, cube, ...a),
  ball = (p, ...a) => mesh(p, sphere, ...a);
const light = new T.HemisphereLight(0xfff5ef, 0xc79ada, 2),
  sun = new T.DirectionalLight(0xffe6b6, 2.1);
sun.position.set(-7, 14, 6);
scene.add(light, sun);
let seed = 347;
function rand() {
  seed = (seed * 16807) % 2147483647;
  return seed / 2147483647;
}
const sites = [
  ["Ira’s cottage", -10, 3],
  ["Moon garden", 10, 4],
  ["Clock tower", -10, -9],
  ["Observatory", 0, -13],
  ["Sky pier", 10, -8],
];
let worlds = [],
  trees = [],
  marks = [],
  orbits = [];
function tree(p, x, z, size, f) {
  let o = group(p);
  o.position.set(x, 0, z);
  o.scale.setScalar(size);
  mesh(o, tube, "#61405b", 0, 1.4, 0, 0.24, 3, 0.24);
  for (let i = 0; i < 7; i++) {
    let a = i * 2.4;
    ball(
      o,
      (f
        ? ["#5754ca", "#9872fa", "#46e4eb"]
        : ["#f590ac", "#ffc0ca", "#ff739e"])[i % 3],
      Math.sin(a) * 1.1,
      3 + rand() * 1.3,
      Math.cos(a) * 1.1,
      1.45,
      1.2,
      1.4,
    );
  }
  return o;
}
for (let f = 0; f < 2; f++) {
  let p = group(),
    glow = f ? "!#60ffff" : "!#ff8847",
    roof = f ? "#453589" : "#a53757",
    wall = f ? "#526097" : "#ffd3a1";
  worlds.push(p);
  box(p, f ? "#144587" : "#5ac3d9", 0, -1.1, 0, 180, 0.3, 180);
  mesh(p, tube, "#694c79", 0, -1, 0, 23, 1.8, 23);
  mesh(p, tube, f ? "#23556b" : "#37413e", 0, -0.13, 0, 22.9, 0.26, 22.9);
  for (let i = 0; i < 64; i++) {
    let a = i * 2.4,
      r = 38 + rand() * 26,
      h = 6 + rand() * 21;
    mesh(
      p,
      f ? cube : cone,
      f ? "#454482" : "#777fad",
      Math.sin(a) * r,
      h / 2 - 3,
      Math.cos(a) * r,
      f ? 4 : 14,
      h,
      f ? 4 : 14,
    );
    if (f)
      box(p, glow, Math.sin(a) * r, h - 3, Math.cos(a) * r, 4.1, 0.25, 4.1);
  }
  ball(p, f ? "!#d5faff" : "!#fff8ca", 12, 16, -43, 6);
  for (let i = 0; i < 46; i++) {
    let a = i * 2.4,
      r = 17 + rand() * 5;
    if (Math.cos(a) < 0.35)
      tree(p, Math.sin(a) * r, Math.cos(a) * r, 0.6 + rand(), f);
  }
  for (let i = 0; i < 220; i++) {
    let x = rand() * 32 - 16,
      z = rand() * 30 - 16;
    if (
      Math.abs(x) > 1.6 &&
      Math.abs(z - 4) > 1.5 &&
      Math.abs(z + 8) > 1.5 &&
      Math.abs(Math.abs(x) - 10) > 1.5
    )
      ball(p, i % 2 ? glow : "#e87da7", x, 0.12, z, 0.11, 0.17, 0.11);
  }
  for (let x of [-10, 0, 10])
    box(p, f ? "#516390" : "#716760", x, 0.015, -2, 2.4, 0.04, 24);
  for (let z of [4, -8])
    box(p, f ? "#516390" : "#716760", 0, 0.025, z, 23, 0.05, 2.4);
  for (let x of [-8, -2, 2, 8])
    for (let z of [-6, 2, 6]) {
      mesh(p, tube, "#48345b", x, 1, z, 0.07, 2, 0.07);
      ball(p, glow, x, 2.1, z, 0.24);
      mesh(p, cone, roof, x, 2.45, z, 0.36, 0.32, 0.36);
    }
  sites.forEach(([name, x, z], i) => {
    let o = group(p);
    o.position.set(x, 0, z - 3);
    if (i === 1) {
      trees.push(tree(o, 0, 0, 1.7, f));
      mesh(o, tube, wall, 0, 0.2, 0, 2, 0.4, 2);
    } else if (i === 4) {
      for (let j = 0; j < 3; j++) {
        let m = mesh(o, ring, glow, 0, 2.4, 0, 1.5 + j * 0.36);
        m.rotation.y = j;
        orbits.push(m);
      }
      ball(o, "!#ffac87", 0, 2.4, 0, 0.85);
    } else {
      let h = [3, 0, 7, 4][i];
      box(o, wall, 0, h / 2, 0, 5, h, 4);
      for (let s of [-2.35, 2.35])
        box(o, "#764255", s, h / 2, 2, h * 0.045, h, 0.2);
      box(o, "#523044", 0, 1.1, 2, 1.2, 2.2, 0.16);
      for (let s of [-1.6, 1.6]) {
        box(o, glow, s, 1.6, 2, 0.85, 1.2, 0.2);
        box(o, roof, s, 1.6, 2.12, 0.08, 1.2, 0.1);
      }
      box(o, roof, 0, h, 0, 5.8, 0.32, 4.8);
      if (i === 3) {
        ball(o, f ? "#51d7df" : "#377093", 0, h, 0, 2.8);
        let lens = mesh(o, tube, "#525078", 1, h + 2, 0, 0.6, 4, 0.6);
        lens.rotation.z = -0.95;
        ball(o, glow, 2.6, h + 3.16, 0, 0.59);
      } else {
        mesh(o, cone, roof, 0, h + 1.4, 0, 4, 3, 3.4).rotation.y = Math.PI / 4;
        if (i === 2) {
          ball(o, glow, 0, 5, 2.1, 1.37, 1.37, 0.15);
          box(o, roof, 0, 5.45, 2.3, 0.11, 0.94, 0.1);
          box(o, roof, 0.34, 5, 2.3, 0.76, 0.12, 0.1);
        }
      }
    }
  });
}
for (let [, x, z] of sites) {
  let m = mesh(scene, new T.OctahedronGeometry(0.42), "!#ff8650", x, 2, z);
  marks.push(m);
  mesh(scene, ring, "!#ffebac", x, 0.08, z, 1).rotation.x = Math.PI / 2;
}
const hero = group(),
  legs = [];
for (let s of [-1, 1]) {
  legs.push(box(hero, "#302b54", s * 0.16, 0.45, 0, 0.23, 0.72, 0.26));
  ball(hero, "#f39748", s * 0.39, 1, 0, 0.14, 0.32, 0.16);
  ball(hero, "#211c3a", s * 0.17, 1.62, 0.39, 0.049);
}
mesh(hero, cone, "#e85839", 0, 1, 0, 0.56, 1.44, 0.56);
ball(hero, "#e6a477", 0, 1.64, 0, 0.46);
ball(hero, "#33223d", 0, 1.84, -0.1, 0.52, 0.46, 0.51);
ball(hero, "#33223d", 0, 2.21, -0.2, 0.27);
mesh(hero, tube, "#ffdc68", 0, 1.33, 0, 0.42, 0.17, 0.42);
box(hero, "#914728", 0, 1, -0.32, 0.49, 0.52, 0.28);
ball(hero, "#344050", 0, 0.08, 0, 0.52, 0.025, 0.38);
let dust = new Float32Array(900);
for (let i = 0; i < 900; i++)
  dust[i] = rand() * (i % 3 === 1 ? 14 : 38) - (i % 3 === 1 ? 0 : 19);
let geo = new T.BufferGeometry();
geo.setAttribute("position", new T.BufferAttribute(dust, 3));
let sparks = new T.Points(
  geo,
  new T.PointsMaterial({ color: 0xffefbd, size: 0.085 }),
);
scene.add(sparks);
// Batch stationary scenery by material and geometry.
for (let world of worlds) {
  world.updateMatrixWorld(true);
  let batches = {};
  world.traverse((o) => {
    if (!o.isMesh || orbits.includes(o) || trees.includes(o.parent)) return;
    (batches[o.geometry.id + "-" + o.material.id] ??= []).push(o);
  });
  for (let list of Object.values(batches)) {
    let batch = new T.InstancedMesh(
      list[0].geometry,
      list[0].material,
      list.length,
    );
    list.forEach((o, i) => {
      batch.setMatrixAt(i, o.matrixWorld);
      o.removeFromParent();
    });
    world.add(batch);
  }
}
let state,
  near = -1,
  target = null,
  keys = {},
  angle = 0,
  zoom = 12,
  intro = true;
function reset() {
  let digits = [2, 3, 4, 5, 6, 7, 8, 9]
    .sort(() => Math.random() - 0.5)
    .slice(0, 3);
  state = {
    f: 0,
    digits,
    order: ["Moon", "Sun", "Star"].sort(() => Math.random() - 0.5),
    step: 0,
    caught: 0,
    notes: [],
    pos: [0, 8],
  };
}
reset();
try {
  state = JSON.parse(localStorage.hollow73) || state;
} catch {}
hero.position.set(state.pos[0], 0, state.pos[1]);
const hunter = group(),
  lantern = new T.PointLight(0xffbc78, 29, 10),
  red = new T.PointLight(0xff1825, 14, 6);
scene.add(lantern);
hunter.add(red);
red.position.y = 1;
mesh(hunter, cone, "#08070e", 0, 1.55, 0, 0.82, 3.7, 0.65);
ball(hunter, "#090610", 0, 3, 0, 0.46, 0.63, 0.5);
for (let s of [-1, 1]) {
  box(hunter, "#090710", s * 0.59, 1.76, 0, 0.17, 2.2, 0.19).rotation.z =
    s * 0.14;
  ball(hunter, "!#ff4021", s * 0.16, 3, 0.48, 0.065, 0.035, 0.058);
}
let delay = 3,
  beat = 0,
  ctx,
  muted = false;
function knock(low) {
  if (!ctx || muted) return;
  let osc = ctx.createOscillator(),
    gain = ctx.createGain(),
    now = ctx.currentTime;
  osc.type = "triangle";
  osc.frequency.value = low ? 91 : 180;
  osc.frequency.exponentialRampToValueAtTime(34, now + 0.17);
  gain.gain.value = 0.17;
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
  osc.connect(gain).connect(ctx.destination);
  osc.start();
  osc.stop(now + 0.28);
}
$("#sound").onclick = () => {
  muted = !muted;
  $("#sound").textContent = muted ? "Sound off" : "Sound on";
};
const trails = [];
function trail(from, to, step, f, real) {
  let o = group(),
    dx = to[0] - from[0],
    dz = to[1] - from[1],
    len = Math.hypot(dx, dz);
  trails.push({ o, step, f });
  for (let i = 1; i < len / 0.8; i++) {
    let a = group(o),
      k = (i * 0.8) / len,
      s = i % 2 ? 1 : -1;
    a.position.set(
      from[0] + dx * k + (s * 0.15 * dz) / len,
      0.095,
      from[1] + dz * k - (s * 0.15 * dx) / len,
    );
    a.rotation.y = Math.atan2(dx, dz);
    let ink = real ? "!#ffce85" : "!#a8cdff";
    ball(a, ink, 0, 0, 0.08, 0.112, 0.016, 0.16);
    if (!real || s === 1) box(a, ink, 0, 0, -0.14, 0.16, 0.022, 0.105);
  }
}
const points = sites.map(([, x, z]) => [x, z]);
trail([0, 8], points[0], 0, 0, true);
trail([0, 8], points[1], 0, 0, false);
trail(points[0], points[1], 1, 0, true);
trail(points[0], points[2], 1, 0, false);
trail(points[1], points[2], 3, 0, true);
trail(points[2], points[4], 4, 1, true);
trail(points[4], points[3], 5, 0, true);
function retreat() {
  let p = hero.position;
  hunter.position.set(p.x > 0 ? -6 : 6, 0, p.z > 0 ? -6 : 6);
  delay = 3;
  beat = 0;
}
function chase(dt, t) {
  let p = hero.position,
    h = hunter.position;
  lantern.position.set(p.x, 2.8, p.z + 1);
  lantern.color.setHex(state.f ? 0x70dfff : 0xffbc78);
  hunter.visible = state.step > 0 && state.step < 6 && !intro;
  let meter = $("#danger");
  meter.hidden = !hunter.visible || !panel.hidden;
  if (meter.hidden) {
    $("#edge").style.opacity = 0;
    return;
  }
  delay -= dt;
  let d = Math.hypot(p.x - h.x, p.z - h.z);
  hunter.rotation.y = Math.atan2(p.x - h.x, p.z - h.z);
  h.y = 0.09 + 0.09 * Math.sin(t * 3);
  if (delay <= 0) {
    let speed = dt * (state.f ? 2.35 : 1.7);
    h.x += (speed * (p.x - h.x)) / Math.max(0.01, d);
    h.z += (speed * (p.z - h.z)) / Math.max(0.01, d);
    beat -= dt;
    if (beat <= 0) {
      knock(true);
      beat = Math.min(1.1, 0.17 + d * 0.07);
    }
  }
  meter.textContent =
    delay > 0
      ? "EVADING  ·  " + Math.ceil(delay) + "s"
      : d < 5
        ? "BEHIND YOU  ·  SHIFT NOW"
        : "FOLLOWER  /  " + Math.ceil(d) + " m";
  $("#edge").style.opacity = Math.max(0, 1 - d / 8);
  if (d < 1.05 && delay <= 0) {
    state.caught++;
    state.f = 0;
    let [x, z] = [null, points[0], points[1], points[1], points[2], points[4]][
      state.step
    ];
    p.set(x, 0, z);
    retreat();
    sync();
    show(
      "Missing time",
      "You wake with mud on your palms. The recorder has another minute of your own voice asking to be let in. Your evidence is safe. Shift years to lose the follower.",
      { "Get up": closePanel },
      "BLACKOUT  /  " + state.caught,
    );
  }
}
retreat();

function sync() {
  for (let { o, step, f } of trails)
    o.visible = step === state.step && f === state.f;

  let f = state.f;
  worlds[0].visible = !f;
  worlds[1].visible = !!f;
  trees[0].visible = state.step >= 2;
  trees[0].scale.setScalar(0.32);
  trees[1].visible = state.step >= 2;
  let color = f ? 0x102438 : 0x30151f;
  scene.background = new T.Color(color);
  scene.fog = new T.Fog(color, 13, 45);
  light.intensity = f ? 0.56 : 0.42;
  sun.intensity = f ? 0.51 : 0.38;
  $("#era").textContent = "MAYANAGAR   /   " + (f ? 2099 : 2026);
  $("#shift").textContent = "⇄  " + (f ? "2026" : "2099") + "   [Q]";
  $("#goal").textContent = [
    "Follow the broken heel · 2026",
    "Follow the amber tracks · Shift to escape",
    "Inspect the tree in 2099",
    "Unlock the tower recorder · 2026",
    "Trace the signal at the sky pier in 2099",
    "Open the observatory in 2026",
    "Decide who gets out",
  ][state.step];
  state.pos = [hero.position.x, hero.position.z];
  try {
    localStorage.hollow73 = JSON.stringify(state);
  } catch {}
}
function closePanel() {
  if (!ctx && window.AudioContext) ctx = new AudioContext();
  ctx?.resume();
  panel.hidden = true;
  intro = false;
  $("header").hidden = $("footer").hidden = false;
  sync();
}
function show(title, text, options = {}, label = "FIELD JOURNAL") {
  target = null;
  keys = {};
  panel.hidden = false;
  tag.hidden = true;
  card.id = intro ? "intro" : "";
  card.replaceChildren();
  for (let [el, str] of [
    ["b", label],
    ["h1", title],
    ["p", text],
  ]) {
    let t = document.createElement(el);
    t.textContent = str;
    card.append(t);
  }
  for (let [str, fn] of Object.entries(options)) {
    let b = document.createElement("button");
    b.textContent = str;
    b.onclick = fn;
    if (!card.querySelector("button")) b.className = "hot";
    card.append(b);
  }
}
function note(title, text) {
  state.notes.push(text);
  state.step++;
  sync();
  show(title, text, { Continue: closePanel }, "EVIDENCE   /   0" + state.step);
}
function puzzle(clock, input = []) {
  let answer = clock
    ? state.order.map((s) => state.digits[["Moon", "Sun", "Star"].indexOf(s)])
    : state.order.slice().reverse();
  let choices = clock ? [...state.digits].sort() : ["Moon", "Sun", "Star"];
  let options = {};
  for (let value of choices)
    options[value] = () => {
      let attempt = [...input, value];
      if (attempt.length < 3) return puzzle(clock, attempt);
      if (attempt.join() != answer.join())
        return show(
          "Out of sync",
          clock
            ? "Match each carving to the number beside it. Read in the order cut into the bark."
            : "Light takes time to travel. Reverse the transmission from the pier.",
          { "Try again": () => puzzle(clock), Leave: closePanel },
        );
      if (clock)
        note(
          "Camera 13",
          "Tower CCTV, 02:17. You enter the tower twice. The second you walks with a limp. A single frame reads SKY PIER / 2099.",
        );
      else
        note(
          "The missing minute",
          "Behind the glass, two figures are wearing Ira’s coat. One begs you to open the door. The other taps a rhythm on the glass. You remember repairing Ira’s left boot with tape. One pair of boots has two intact heels. The other leaves a broken print.",
        );
    };
  show(
    clock ? "Set the clock" : "Align the lens",
    (clock ? state.notes[0] + "\n" + state.notes[2] : state.notes[4]) +
      "\n\n" +
      [...input, ...Array(3 - input.length).fill("—")].join("   /   "),
    { ...options, Clear: () => puzzle(clock), Leave: closePanel },
    "MECHANISM   /   0" + (clock ? 1 : 2),
  );
}
function end(choice) {
  let title = ["The passenger", "The last print", "Case closed"][choice];
  let text = [
    "You unlock the door for the voice. On the walk home, its tracks are blue and perfectly even. From inside your phone, Ira whispers, “That’s how it learned my voice.”",
    "The woman with the broken heel takes your hand. The other keeps knocking until sunrise. Outside, Ira turns your left boot over. The heel is missing too.",
    "You seal the room. At dawn the police find a sealed evidence bag on the steps. Two left boots, both in your size.",
  ][choice];
  show(
    title,
    text + "\n\nBlackouts this run · " + state.caught,
    {
      "New investigation": () => {
        reset();
        hero.position.set(0, 0, 8);
        angle = 0;
        retreat();
        closePanel();
      },
      "Revisit choice": investigate,
    },
    "ENDING  " + (choice + 1) + " / 3",
  );
}
function investigate() {
  let { step, f, digits, order } = state;
  if (near < 0) return;
  if (near === 3 && step === 6)
    return show(
      "One door",
      "The voice knows your childhood nickname. The silent woman lifts her boot. Under the tape, the left heel is gone.",
      {
        "Trust the voice": () => end(0),
        "Trust the tracks": () => end(1),
        "Seal the room": () => end(2),
      },
    );
  if (!step && near === 1 && !f)
    return show(
      "A perfect pair",
      "Two complete heels. Whoever left these tracks was wearing new boots. Ira’s left heel snapped off last week. Follow the amber prints back west.",
      { Back: closePanel },
    );
  if (near == 0 && !step && !f)
    return note(
      "Evidence bag 01",
      "A wet boot. A seed sewn into its lining. On the sole, Moon = " +
        digits[0] +
        ", Sun = " +
        digits[1] +
        ", Star = " +
        digits[2] +
        ". Plant the seed at the end of the amber trail. Someone is following you. Shift years to throw them off, then return to 2026.",
    );
  if (near == 1 && step == 1 && !f)
    return note(
      "Buried evidence",
      "You bury the seed. Three tiny scratches appear on its stem. Shift to 2099 here to see what they become.",
    );
  if (near == 1 && step == 2 && f)
    return note(
      "A message in bark",
      "The carvings read " +
        order.join(" → ") +
        ". Below them is a sketch of the clock tower before it broke.",
    );
  if (near == 2 && step == 3 && !f) return puzzle(true);
  if (near == 4 && step == 4 && f)
    return note(
      "A returning signal",
      "The pier transmits " +
        order.join(" → ") +
        ". A second voice copies the first, breath for breath. A warning in Ira’s handwriting reads “Reverse the signal at the observatory in 2026. Never trust a voice.”",
    );
  if (near == 3 && step == 5 && !f) return puzzle(false);
  show(
    sites[near][0],
    [
      "A framed photograph shows Ira and you beneath a tree that has yet to grow.",
      "A brass plaque reads “Time is a gardener.”",
      "The hands twitch. The mechanism works only in 2026.",
      "The telescope points at a patch of empty sky.",
      "The rings catch faint voices from 2099.",
    ][near] +
      "\n\nNext — " +
      $("#goal").textContent,
    { Back: closePanel },
  );
}
tag.onclick = investigate;
$("#shift").onclick = () => {
  state.f ^= 1;
  retreat();
  knock(false);
  sync();
  $("#flash").animate([{ opacity: 0.18 }, { opacity: 0 }], 450);
};
$("#map").onclick = () =>
  show(
    "District map",
    "Choose a place to walk there. You can also tap the ground or use WASD. Drag to orbit, scroll to zoom. Q shifts years and E investigates.",
    {
      ...Object.fromEntries(
        sites.map(([n, x, z]) => [
          n,
          () => {
            closePanel();
            target = { x, z };
          },
        ]),
      ),
      Back: closePanel,
    },
  );
$("#book").onclick = () =>
  show(
    "Your clues",
    state.notes.join("\n\n") ||
      "Ira’s left heel broke a week ago. Follow the uneven amber tracks.",
    { Back: closePanel },
  );
onkeydown = (e) => {
  if (!panel.hidden) {
    if (e.key === "Escape" && !intro) closePanel();
    return;
  }
  keys[e.code] = true;
  if (!e.repeat && e.code === "KeyQ") $("#shift").click();
  if (!e.repeat && e.code === "KeyE") investigate();
};
onkeyup = (e) => (keys[e.code] = false);
onblur = () => (keys = {});
let drag,
  ray = new T.Raycaster(),
  ground = new T.Plane(new T.Vector3(0, 1, 0), 0),
  canvas = renderer.domElement;
canvas.onpointerdown = (e) => (drag = [e.clientX, e.clientY, angle]);
canvas.onpointermove = (e) => {
  if (drag) angle = drag[2] - (e.clientX - drag[0]) * 0.007;
};
canvas.onpointerup = (e) => {
  if (drag && Math.hypot(e.clientX - drag[0], e.clientY - drag[1]) < 8) {
    ray.setFromCamera(
      {
        x: (e.clientX / innerWidth) * 2 - 1,
        y: 1 - (e.clientY / innerHeight) * 2,
      },
      cam,
    );
    target = ray.ray.intersectPlane(ground, new T.Vector3());
  }
  drag = null;
};
canvas.onwheel = (e) =>
  (zoom = Math.max(9, Math.min(24, zoom + e.deltaY * 0.01)));
let last = 0;
function frame(ms) {
  let dt = Math.min(0.08, (ms - last) / 1000),
    t = ms * 0.001;
  last = ms;
  let p = hero.position;
  if (panel.hidden) {
    let dx =
        +(keys.KeyD || keys.ArrowRight || 0) -
        (keys.KeyA || keys.ArrowLeft || 0),
      dz =
        +(keys.KeyS || keys.ArrowDown || 0) - (keys.KeyW || keys.ArrowUp || 0);
    let x = dx * Math.cos(angle) + dz * Math.sin(angle),
      z = dz * Math.cos(angle) - dx * Math.sin(angle);
    if (dx || dz) target = null;
    if (target) {
      x = target.x - p.x;
      z = target.z - p.z;
      if (Math.hypot(x, z) < 0.12) {
        target = null;
        x = z = 0;
      }
    }
    let len = Math.hypot(x, z);
    if (len) {
      let v = Math.min((dt * 6.5) / len, target ? 1 : 10);
      p.x = T.MathUtils.clamp(p.x + x * v, -14, 14);
      p.z = T.MathUtils.clamp(p.z + z * v, -14, 11);
      hero.rotation.y = Math.atan2(x, z);
    }
    legs.forEach(
      (l, i) =>
        (l.rotation.x = len ? Math.sin(t * 15 + i * Math.PI) * 0.65 : 0),
    );
    near = sites.findIndex(([, x, z]) => Math.hypot(x - p.x, z - p.z) < 2.45);
    tag.hidden = near < 0;
    if (near >= 0) tag.textContent = "E   ·   " + sites[near][0];
  }
  sparks.rotation.y = t * 0.028;
  marks.forEach((m, i) => {
    m.rotation.y = t;
    m.position.y = 2.25 + 0.25 * Math.sin(t * 3 + i);
  });
  orbits.forEach((m, i) => {
    m.rotation.y = t * 0.6 + i;
    m.rotation.x = t * 0.38;
  });
  if (intro) {
    cam.position.set(14 + Math.sin(t * 0.22) * 3, 12, 23);
    cam.lookAt(-3, 2, -5);
  } else {
    let r = zoom * (cam.aspect < 0.8 ? 1.24 : 1);
    cam.position.set(
      p.x + Math.sin(angle) * r * 0.76,
      r * 0.75,
      p.z + Math.cos(angle) * r * 0.76,
    );
    cam.lookAt(p.x, 1, p.z);
  }
  chase(dt, t);
  renderer.render(scene, cam);
  requestAnimationFrame(frame);
}
sync();
show(
  "The Second Pair",
  "02:17 AM. Ira has been missing for six days. Two sets of footprints lead away from your door. Only one has her broken left heel. Your phone rings. It’s your own number, calling from 2099.",
  {
    [state.step ? "Resume investigation" : "Follow the tracks  →"]: closePanel,
  },
  "MAYANAGAR    /    CASE  017",
);
requestAnimationFrame(frame);
