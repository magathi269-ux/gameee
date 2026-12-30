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
    glow = f ? "!#60ffff" : "!#fff4b0",
    roof = f ? "#453589" : "#a53757",
    wall = f ? "#526097" : "#ffd3a1";
  worlds.push(p);
  box(p, f ? "#144587" : "#5ac3d9", 0, -1.1, 0, 180, 0.3, 180);
  mesh(p, tube, "#694c79", 0, -1, 0, 23, 1.8, 23);
  mesh(p, tube, f ? "#23556b" : "#80bd76", 0, -0.13, 0, 22.9, 0.26, 22.9);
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
    box(p, f ? "#516390" : "#e5bb88", x, 0.015, -2, 2.4, 0.04, 24);
  for (let z of [4, -8])
    box(p, f ? "#516390" : "#e5bb88", 0, 0.025, z, 23, 0.05, 2.4);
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
  let m = mesh(scene, new T.OctahedronGeometry(0.42), "!#ffe583", x, 2, z);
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
    notes: [],
    pos: [0, 8],
  };
}
reset();
try {
  state = JSON.parse(localStorage.spring73) || state;
} catch {}
hero.position.set(state.pos[0], 0, state.pos[1]);
function sync() {
  let f = state.f;
  worlds[0].visible = !f;
  worlds[1].visible = !!f;
  trees[0].visible = state.step >= 2;
  trees[0].scale.setScalar(0.32);
  trees[1].visible = state.step >= 2;
  let color = f ? 0x24205d : 0xffc8b8;
  scene.background = new T.Color(color);
  scene.fog = new T.Fog(color, 24, 79);
  light.intensity = f ? 1.2 : 2;
  sun.intensity = f ? 1 : 2.1;
  $("#era").textContent = "MAYANAGAR   /   " + (f ? 2099 : 2026);
  $("#shift").textContent = "⇄  " + (f ? "2026" : "2099") + "   [Q]";
  $("#goal").textContent = [
    "Search Ira’s cottage in 2026",
    "Plant the seed in the moon garden",
    "Find the tree’s secret in 2099",
    "Repair the clock in 2026",
    "Trace the signal at the sky pier in 2099",
    "Open the observatory in 2026",
    "Choose Ira’s fate at the observatory",
  ][state.step];
  state.pos = [hero.position.x, hero.position.z];
  try {
    localStorage.spring73 = JSON.stringify(state);
  } catch {}
}
function closePanel() {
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
          "The clock strikes thirteen",
          "A voice in the gears says “I’m still here. Find my signal at the sky pier in 2099.”",
        );
      else
        note(
          "The missing minute",
          "Ira appears inside the lens. “I stepped through to warn us about a comet. The clock trapped me in one minute for 73 years. You can pull me home, or send my warning back. The lens only has one charge.”",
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
function end(rescue) {
  show(
    rescue ? "A late spring" : "A sky of lanterns",
    rescue
      ? "Ira tumbles onto the grass. Together you spend the night charting the comet by hand. At dawn a second moon appears. You have one year to prepare."
      : "Your warning reaches the valley. In 2099 the observatory stands empty, but every spring the town lights 73 lanterns. One flickers in Ira’s handwriting. “I see you.”",
    {
      "New investigation": () => {
        reset();
        hero.position.set(0, 0, 8);
        angle = 0;
        closePanel();
      },
      "Revisit choice": investigate,
    },
    rescue ? "ENDING  1 / 2" : "ENDING  2 / 2",
  );
}
function investigate() {
  let { step, f, digits, order } = state;
  if (near < 0) return;
  if (near == 3 && step === 6)
    return show("One charge", "The lens is starting to crack.", {
      "Bring Ira home": () => end(true),
      "Send the warning": () => end(false),
    });
  if (near == 0 && !step && !f)
    return note(
      "An envelope for you",
      "Ira left a seed and a key. Moon = " +
        digits[0] +
        ", Sun = " +
        digits[1] +
        ", Star = " +
        digits[2] +
        ". Her note says “Plant this in the moon garden. Give it 73 springs.”",
    );
  if (near == 1 && step == 1 && !f)
    return note(
      "First roots",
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
        ". Ira whispers “At the observatory in 2026, play my signal backwards.”",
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
  sync();
  $("#flash").animate([{ opacity: 0.65 }, { opacity: 0 }], 450);
};
$("#map").onclick = () =>
  show(
    "Valley guide",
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
      "Ira vanished on the night of the eclipse. Her cottage is west of the central path.",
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
  renderer.render(scene, cam);
  requestAnimationFrame(frame);
}
sync();
show(
  "The 73rd Spring",
  "Your friend Ira disappeared last night. This morning, a letter arrived in her handwriting. It was posted in 2099.",
  { [state.step ? "Resume investigation" : "Enter the valley  →"]: closePanel },
  "MAYANAGAR    /    A TIME MYSTERY",
);
requestAnimationFrame(frame);
