// عيادة الصديقات 3D - First-Person Doctor POV (Surgeon Simulator Style!)
// Works 100% offline via local lib/three.min.js (r128) & lib/OrbitControls.js
(() => {
  const DIAGNOSIS_LINE = "ده أكيد تهيؤات وحالة نفسية متدهورة 😂";

  const CASES = [
    {
      title: "إرهاق وسهر كتير",
      temp: 38.4,
      bpm: 102,
      bp: "118/78",
      diagnosis: DIAGNOSIS_LINE,
      patientIntro: "بالراحة يا دكتورة إيدك تقيلة 😂 أنا جسمي مكسر أصلاً!",
      advice: [
        "نوم بدري لمدة يومين (مفيش تيك توك بعد 12!).",
        "كوباية شاي بليمون أو ينسون دافي بالليل.",
        "خروجة لطيفة وأكلة بتحبها أول ما تخف.",
      ],
    },
    {
      title: "دوخة من قلة الأكل",
      temp: 37.8,
      bpm: 96,
      bp: "105/68",
      diagnosis: DIAGNOSIS_LINE,
      patientIntro: "إيه يا دكتورة شايفة الدنيا بتلف بيا 😵‍💫",
      advice: [
        "فطار محترم الصبح قبل ما تنزل من البيت.",
        "شرب مية كتير وعصير فريش.",
        "استراحة 15 دقيقة وضحكة حلوة مع صاحبتها الدكتورة.",
      ],
    },
    {
      title: "شوية توتر قبل الامتحان",
      temp: 38.1,
      bpm: 112,
      bp: "126/82",
      diagnosis: DIAGNOSIS_LINE,
      patientIntro: "قلبي هيطلع من مكانه يا دكتورة! أمانة عليكي بالراحة 😭",
      advice: [
        "تمرين تنفس عميق 5 مرات (شهيق وزفير براحة).",
        "تقليل القهوة والشوكولاتة بالليل.",
        "تأكيد رسمي من الدكتورة إن كله هيعدي على خير 💕.",
      ],
    },
  ];

  const TOOLS = {
    thermometer: {
      emoji: "🌡️",
      duration: 1150,
      targets: ["mouth", "forehead"],
      doctorLine: (d, p) => `ثبتي يا ${p}! بقيس الحرارة دلوقتي…`,
      patientLine: () =>
        state.temp >= 38
          ? `أوباا! الحرارة عالية شوية (${state.temp.toFixed(1)}°) 🤒`
          : `الحمد لله الحرارة طبيعية!`,
    },
    stethoscope: {
      emoji: "🩺",
      duration: 1350,
      targets: ["chest"],
      doctorLine: (d, p) => `خدي نفس عميق يا ${p} أسمع نبض قلبك…`,
      patientLine: () => `آااي السماعة ساقعة! بتزغزغيني يا دكتورة 😆`,
    },
    bp: {
      emoji: "🩸",
      duration: 1300,
      targets: ["arm"],
      doctorLine: (d, p) => `سيبي إيدك خالص يا ${p} عشان جهاز الضغط.`,
      patientLine: () => `ده بيضغط جامد شوية بس تمام 😅 (${state.bp})`,
    },
    penlight: {
      emoji: "🔦",
      duration: 1050,
      targets: ["mouth", "forehead"],
      doctorLine: (d, p) => `افتحي بقك وقولي آااااا يا ${p}!`,
      patientLine: () => `آااااااا 😆 يا دكتورة النور في عيني!`,
    },
    icepack: {
      emoji: "🧊",
      duration: 1150,
      targets: ["forehead"],
      doctorLine: (d, p) => `استحملي يا ${p}، الكمادة الباردة هتنزّل السخونية.`,
      patientLine: () => `أوووه ساقعة أوي بس ريّحتني فعلاً 😌`,
    },
    tea: {
      emoji: "🍵",
      duration: 1150,
      targets: ["mouth"],
      doctorLine: (d, p) => `خدي بُق شاي دافي مع الفيتامينات يا ${p}.`,
      patientLine: () => `الله! طعمه تحفة، تسلم إيدك يا أحلى دكتورة 💕`,
    },
    bandaid: {
      emoji: "🩹",
      duration: 850,
      targets: ["arm"],
      doctorLine: (d, p) => `وأحلى لزقة كيوت عشان الشطارة يا ${p}!`,
      patientLine: () => `يا سلام على الدلع والاهتمام 🥰`,
    },
    syringe: {
      emoji: "💉",
      duration: 1100,
      targets: ["arm"],
      doctorLine: (d, p) => `متبصيش يا ${p}! شكة صغنونة خالص مش هتحسي بيها 💉`,
      patientLine: () => `آاااااااااه!! إيه ده يا دكتورة زينة إيدك تقيلة 😭😂`,
    },
  };

  const REQUIRED_TOOLS = ["thermometer", "stethoscope", "bp", "icepack", "tea"];

  // Camera Presets: Default is First-Person Doctor POV standing over the patient bed!
  const CAM_PRESETS = {
    pov: { pos: new THREE.Vector3(0.15, 2.78, 2.25), target: new THREE.Vector3(0.28, 1.38, -0.25) },
    head: { pos: new THREE.Vector3(1.15, 2.48, 1.48), target: new THREE.Vector3(1.38, 1.56, -0.2) },
    desk: { pos: new THREE.Vector3(-3.25, 1.54, 0.35), target: new THREE.Vector3(-3.25, 1.44, -1.03) },
    overview: { pos: new THREE.Vector3(-0.35, 3.85, 7.6), target: new THREE.Vector3(-0.35, 1.35, -0.35) },
  };

  const state = {
    caseIndex: 0,
    doctorName: "زينة",
    patientName: "شهد",
    temp: 38.4,
    bpm: 102,
    bp: "118/78",
    mood: 42,
    completed: new Set(),
    selectedTool: "stethoscope",
    activeCam: "pov",
    isExamining: false,
    muted: false,
    ecgPhase: 0,
  };

  const $ = (id) => document.getElementById(id);

  // -------------------- AUDIO SFX --------------------
  let audioCtx = null;
  function getAudioCtx() {
    if (state.muted) return null;
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }
  function playTone(freq, duration = 0.14, type = "sine", vol = 0.08, delay = 0) {
    const ctx = getAudioCtx();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(vol, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }
  function playToolSound(toolId) {
    if (toolId === "thermometer") {
      playTone(880, 0.12, "sine", 0.08, 0);
      playTone(1174, 0.16, "sine", 0.08, 0.16);
    } else if (toolId === "stethoscope") {
      for (let i = 0; i < 3; i++) {
        playTone(95, 0.11, "triangle", 0.15, i * 0.4);
        playTone(75, 0.14, "triangle", 0.12, i * 0.4 + 0.14);
      }
    } else if (toolId === "bp") {
      playTone(220, 0.25, "sawtooth", 0.03, 0);
      playTone(300, 0.25, "sawtooth", 0.03, 0.25);
    } else if (toolId === "syringe") {
      playTone(980, 0.08, "triangle", 0.12, 0);
      playTone(520, 0.14, "sine", 0.09, 0.1);
    } else {
      playTone(523, 0.12, "sine", 0.07, 0);
      playTone(659, 0.12, "sine", 0.07, 0.1);
      playTone(784, 0.2, "sine", 0.08, 0.2);
    }
  }

  // -------------------- SPEECH BUBBLES --------------------
  let docTimer = null;
  let patTimer = null;
  function showDoctorBubble(text, ms = 3200) {
    const el = $("doctorBubble");
    el.textContent = text;
    el.classList.remove("hidden");
    clearTimeout(docTimer);
    docTimer = setTimeout(() => el.classList.add("hidden"), ms);
  }
  function showPatientBubble(text, ms = 3600) {
    const el = $("patientBubble");
    el.textContent = text;
    el.classList.remove("hidden");
    clearTimeout(patTimer);
    patTimer = setTimeout(() => el.classList.add("hidden"), ms);
  }

  // -------------------- THREE.JS SCENE (r128 compatible) --------------------
  const viewport = $("viewport3d");
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0xece1d0);
  scene.fog = new THREE.Fog(0xece1d0, 14, 30);

  const camera = new THREE.PerspectiveCamera(
    52,
    Math.max(1, viewport.clientWidth) / Math.max(1, viewport.clientHeight),
    0.05,
    60
  );
  camera.position.copy(CAM_PRESETS.pov.pos);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(viewport.clientWidth, viewport.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  if (THREE.sRGBEncoding !== undefined) renderer.outputEncoding = THREE.sRGBEncoding;
  viewport.appendChild(renderer.domElement);

  const controls = new THREE.OrbitControls(camera, renderer.domElement);
  controls.target.copy(CAM_PRESETS.pov.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.minDistance = 1.4;
  controls.maxDistance = 12;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.enabled = false; // Disabled in POV so dragging moves your doctor hand!
  controls.update();

  let camTween = null;
  controls.addEventListener("start", () => {
    camTween = null;
  });

  function moveCameraTo(presetName) {
    const p = CAM_PRESETS[presetName];
    if (!p) return;
    state.activeCam = presetName;
    controls.enabled = presetName === "overview";
    camTween = {
      startPos: camera.position.clone(),
      endPos: p.pos.clone(),
      startTarget: controls.target.clone(),
      endTarget: p.target.clone(),
      t: 0,
    };
    document.querySelectorAll(".cam-btn[data-cam]").forEach((b) => {
      b.classList.toggle("active", b.dataset.cam === presetName);
    });
    // Hide FPS hand when zoomed out or sitting at the desk
    fpsHandGroup.visible = presetName === "pov" || presetName === "head";
  }

  // Lighting (balanced so natural skin tone & beige clinic never wash out!)
  scene.add(new THREE.HemisphereLight(0xfff4e6, 0x8a7560, 0.72));
  const sunLight = new THREE.DirectionalLight(0xffe9cc, 0.92);
  sunLight.position.set(-3.5, 7.5, 4.5);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 0.5;
  sunLight.shadow.camera.far = 20;
  sunLight.shadow.camera.left = -6;
  sunLight.shadow.camera.right = 6;
  sunLight.shadow.camera.top = 6;
  sunLight.shadow.camera.bottom = -6;
  scene.add(sunLight);

  const fillLight = new THREE.DirectionalLight(0xbbeeff, 0.55);
  fillLight.position.set(4, 3, -2);
  scene.add(fillLight);

  // Helpers
  const stdMat = (color, roughness = 0.65, metalness = 0.05) =>
    new THREE.MeshStandardMaterial({ color, roughness, metalness });

  function makeCapsule(radius, length, mat) {
    const g = new THREE.Group();
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 16), mat);
    cyl.castShadow = true;
    const top = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 14), mat);
    top.position.y = length / 2;
    top.castShadow = true;
    const bot = new THREE.Mesh(new THREE.SphereGeometry(radius, 14, 14), mat);
    bot.position.y = -length / 2;
    bot.castShadow = true;
    g.add(cyl, top, bot);
    return g;
  }

  function createTileTexture() {
    // Modern warm light-oak wood planks texture
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 512;
    const ctx = c.getContext("2d");
    const tones = ["#e7dccb", "#e1d5c2", "#ede3d4", "#ddd0bc"];
    const plankH = 64;
    for (let y = 0; y < 512; y += plankH) {
      const idx = (y / plankH) % tones.length;
      ctx.fillStyle = tones[idx];
      ctx.fillRect(0, y, 512, plankH);
      // subtle wood grain lines
      ctx.strokeStyle = "rgba(130, 108, 82, 0.08)";
      ctx.lineWidth = 2;
      for (let g = 8; g < plankH; g += 12) {
        ctx.beginPath();
        ctx.moveTo(0, y + g);
        ctx.lineTo(512, y + g);
        ctx.stroke();
      }
      // plank seam
      ctx.strokeStyle = "rgba(110, 92, 70, 0.22)";
      ctx.lineWidth = 2;
      ctx.strokeRect(0, y, 512, plankH);
      const splitX = ((y / plankH) * 190 + 140) % 420;
      ctx.beginPath();
      ctx.moveTo(splitX, y);
      ctx.lineTo(splitX, y + plankH);
      ctx.stroke();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(4, 4);
    if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createEyeChartTexture() {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 320;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 256, 320);
    ctx.strokeStyle = "#8bc2c9";
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, 240, 304);
    ctx.fillStyle = "#2b6777";
    ctx.textAlign = "center";
    ctx.font = "900 44px Cairo, sans-serif";
    ctx.fillText("E", 128, 68);
    ctx.font = "800 30px Cairo, sans-serif";
    ctx.fillText("أ  ب  ت", 128, 122);
    ctx.font = "700 24px Cairo, sans-serif";
    ctx.fillText("ج  ح  خ  د", 128, 170);
    ctx.fillStyle = "#2ea395";
    ctx.fillRect(114, 240, 28, 44);
    ctx.fillRect(106, 248, 44, 28);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createFaceCanvasTexture(isDoctor = false) {
    const c = document.createElement("canvas");
    c.width = 256;
    c.height = 256;
    const ctx = c.getContext("2d");
    const tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
    return { canvas: c, ctx, texture: tex, isDoctor };
  }

  function drawCartoonFace(faceObj, opts = {}) {
    const { ctx, texture, isDoctor } = faceObj;
    const skin = opts.skin || "#f2cfc4";
    const smile = opts.smile ?? 0.2;
    const photo = opts.photoImg || null;
    const surprised = opts.surprised || false;

    ctx.clearRect(0, 0, 256, 256);

    if (photo) {
      // Draw skin base so feathered edges blend smoothly into head
      ctx.fillStyle = skin;
      ctx.fillRect(0, 0, 256, 256);

      ctx.save();
      ctx.beginPath();
      ctx.ellipse(128, 128, 124, 126, 0, 0, Math.PI * 2);
      ctx.clip();

      const size = Math.min(photo.width, photo.height);
      const sx = (photo.width - size) / 2;
      const sy = (photo.height - size) / 2;
      ctx.drawImage(photo, sx, sy, size, size, 0, 0, 256, 256);

      // Subtle warm glow on cheeks when feverish/healthy
      if (surprised) {
        ctx.fillStyle = "rgba(255, 110, 140, 0.14)";
        ctx.fillRect(0, 0, 256, 256);
      }
      ctx.restore();

      texture.needsUpdate = true;
      return;
    }

    ctx.fillStyle = skin;
    ctx.fillRect(0, 0, 256, 256);

    // Blush / Fever Cheeks
    ctx.fillStyle = "rgba(255,112,144,0.62)";
    ctx.beginPath();
    ctx.ellipse(68, 152, 26, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(188, 152, 26, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = "#242120";
    const eyeRy = surprised ? 26 : 20;
    ctx.beginPath();
    ctx.ellipse(88, 112, 16, eyeRy, 0, 0, Math.PI * 2);
    ctx.ellipse(168, 112, 16, eyeRy, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(93, 105, 6, 0, Math.PI * 2);
    ctx.arc(173, 105, 6, 0, Math.PI * 2);
    ctx.fill();

    // Eyebrows
    ctx.strokeStyle = "#4d342d";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(64, surprised ? 68 : 80);
    ctx.quadraticCurveTo(88, surprised ? 56 : 70, 108, surprised ? 70 : 82);
    ctx.moveTo(148, surprised ? 70 : 82);
    ctx.quadraticCurveTo(168, surprised ? 56 : 70, 192, surprised ? 68 : 80);
    ctx.stroke();

    if (isDoctor) {
      ctx.strokeStyle = "#265561";
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(88, 112, 32, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(168, 112, 32, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Mouth
    ctx.strokeStyle = "#9e4444";
    ctx.fillStyle = "#d9647a";
    ctx.lineWidth = 9;
    ctx.beginPath();
    if (surprised) {
      ctx.ellipse(128, 190, 20, 24, 0, 0, Math.PI * 2);
      ctx.fill();
    } else if (smile > 0.6) {
      ctx.moveTo(94, 178);
      ctx.quadraticCurveTo(128, 214, 162, 178);
      ctx.stroke();
    } else {
      ctx.moveTo(104, 188);
      ctx.quadraticCurveTo(128, 172, 152, 188);
      ctx.stroke();
    }

    texture.needsUpdate = true;
  }

  // Live Monitor Screen
  const monitorCanvas = document.createElement("canvas");
  monitorCanvas.width = 512;
  monitorCanvas.height = 320;
  const mCtx = monitorCanvas.getContext("2d");
  const monitorTexture = new THREE.CanvasTexture(monitorCanvas);
  if (THREE.sRGBEncoding !== undefined) monitorTexture.encoding = THREE.sRGBEncoding;

  function drawMonitorScreen() {
    mCtx.fillStyle = "#0f272e";
    mCtx.fillRect(0, 0, 512, 320);

    mCtx.font = "800 32px Cairo, sans-serif";
    mCtx.fillStyle = "#ffd166";
    mCtx.fillText(
      state.completed.has("thermometer") || state.completed.has("icepack")
        ? `🌡 ${state.temp.toFixed(1)}°C`
        : "🌡 --.-°C",
      24,
      54
    );

    mCtx.fillStyle = "#ff6b81";
    mCtx.textAlign = "right";
    mCtx.fillText(
      state.completed.has("stethoscope") ? `❤ ${state.bpm} BPM` : "❤ -- BPM",
      488,
      54
    );

    mCtx.textAlign = "left";
    mCtx.fillStyle = "#7ce8ff";
    mCtx.fillText(state.completed.has("bp") ? `BP: ${state.bp}` : "BP: ---/--", 24, 286);
    mCtx.textAlign = "right";
    mCtx.fillStyle = "#62f5b4";
    mCtx.font = "700 26px Cairo, sans-serif";
    mCtx.fillText(
      REQUIRED_TOOLS.every((t) => state.completed.has(t)) ? "تم الشفاء ✓" : "مباشر ●",
      488,
      286
    );
    mCtx.textAlign = "left";

    mCtx.strokeStyle = "#45f0a8";
    mCtx.lineWidth = 7;
    mCtx.lineJoin = "round";
    mCtx.beginPath();
    for (let x = 20; x < 492; x += 6) {
      const phase = x * 0.045 - state.ecgPhase;
      const mod = ((phase % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      let y = 170;
      if (mod > 2.2 && mod < 2.45) y = 135;
      else if (mod >= 2.45 && mod < 2.65) y = 212;
      else if (mod >= 2.65 && mod < 2.95) y = 96;
      else if (mod >= 2.95 && mod < 3.25) y = 198;
      if (x === 20) mCtx.moveTo(x, y);
      else mCtx.lineTo(x, y);
    }
    mCtx.stroke();
    monitorTexture.needsUpdate = true;
  }

  // -------------------- BUILD MODERN CLINIC ROOM --------------------
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshStandardMaterial({ map: createTileTexture(), roughness: 0.62, metalness: 0.04 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Minimalist woven neutral rug under bed
  const rug = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.025, 3.6), stdMat(0xe6e9eb, 0.96));
  rug.position.set(0.35, 0.012, -0.2);
  rug.receiveShadow = true;
  scene.add(rug);

  // Warm Modern Beige Walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(16, 6, 0.25), stdMat(0xe7d9c4, 0.9));
  backWall.position.set(-0.5, 3, -3.5);
  backWall.receiveShadow = true;
  scene.add(backWall);

  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 6, 12), stdMat(0xe2d3bc, 0.9));
  leftWall.position.set(-5.6, 3, 1.2);
  leftWall.receiveShadow = true;
  scene.add(leftWall);

  // Sleek Fluted Wood Slat Accent Wall Panel behind the bed
  const slatBacking = new THREE.Mesh(new THREE.BoxGeometry(5.4, 3.4, 0.06), stdMat(0x3a3028, 0.85));
  slatBacking.position.set(1.2, 2.35, -3.35);
  scene.add(slatBacking);

  const slatMat = stdMat(0xcfa980, 0.68);
  for (let i = 0; i < 20; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.36, 0.1), slatMat);
    slat.position.set(-1.3 + i * 0.265, 2.35, -3.31);
    slat.castShadow = true;
    scene.add(slat);
  }

  // Warm recessed LED strip light above wood slat wall
  const ledStrip = new THREE.Mesh(
    new THREE.BoxGeometry(5.4, 0.06, 0.06),
    new THREE.MeshBasicMaterial({ color: 0xfff0d1 })
  );
  ledStrip.position.set(1.2, 4.08, -3.3);
  scene.add(ledStrip);

    // Subtle architectural baseboard
  const lowerBand = new THREE.Mesh(new THREE.BoxGeometry(16, 0.18, 0.29), stdMat(0x3a3028, 0.6));
  lowerBand.position.set(-0.5, 0.09, -3.48);
  scene.add(lowerBand);

  // Modern 3D Clinic Name Sign Plaque ("عيادة الدكتورة زينة")
  function createClinicSignTexture() {
    const c = document.createElement("canvas");
    c.width = 768;
    c.height = 160;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#2b241e";
    ctx.fillRect(0, 0, 768, 160);
    ctx.strokeStyle = "#d9b784";
    ctx.lineWidth = 8;
    ctx.strokeRect(10, 10, 748, 140);
    ctx.fillStyle = "#f5e3c2";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "900 58px Cairo, sans-serif";
    ctx.fillText("عيادة الدكتورة زينة", 384, 82);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  const signBoard = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 0.68, 0.08),
    new THREE.MeshStandardMaterial({ map: createClinicSignTexture(), roughness: 0.45, metalness: 0.1 })
  );
  signBoard.position.set(1.2, 4.55, -3.32);
  scene.add(signBoard);

  // -------------------- MODERN DOCTOR'S DESK, CHAIR & DEVICES --------------------
  function createDeskMonitorTexture() {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 300;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#182126";
    ctx.fillRect(0, 0, 512, 300);
    ctx.fillStyle = "#223038";
    ctx.fillRect(16, 16, 480, 48);
    ctx.fillStyle = "#62f5b4";
    ctx.font = "800 22px Cairo, sans-serif";
    ctx.fillText("عيادة الدكتورة زينة • ملف شهد", 28, 48);
    ctx.fillStyle = "#f2e6d4";
    ctx.font = "700 20px Cairo, sans-serif";
    ctx.fillText("الحالة: قيد الكشف ✓", 28, 108);
    ctx.fillStyle = "#ffd166";
    ctx.fillText("الحرارة: متابعة مباشرة", 28, 152);
    ctx.fillStyle = "#7ce8ff";
    ctx.fillText("النبض والضغط: متصل", 28, 196);
    // Mini bar chart
    const bars = [42, 68, 54, 86, 62, 92, 74];
    bars.forEach((h, idx) => {
      ctx.fillStyle = idx % 2 === 0 ? "#2ea395" : "#d9a97c";
      ctx.fillRect(300 + idx * 26, 250 - h, 18, h);
    });
    const tex = new THREE.CanvasTexture(c);
    if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  const deskGroup = new THREE.Group();
  deskGroup.position.set(-3.1, 0, -0.75);
  deskGroup.rotation.y = 0;

  const deskWoodMat = stdMat(0xd9bfa0, 0.58);
  const deskMetalMat = stdMat(0x282c32, 0.35, 0.65);

  // Tabletop
  const dTop = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.09, 1.05), deskWoodMat);
  dTop.position.set(0, 0.94, 0);
  dTop.castShadow = true;
  dTop.receiveShadow = true;
  deskGroup.add(dTop);

  // Drawer unit on right side of desk
  const dDrawer = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.78, 0.92), stdMat(0xf1e8da, 0.7));
  dDrawer.position.set(0.76, 0.5, 0);
  dDrawer.castShadow = true;
  deskGroup.add(dDrawer);
  [0.68, 0.44].forEach((hy) => {
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.05), stdMat(0xc9a976, 0.3, 0.7));
    handle.position.set(0.76, hy, 0.48);
    deskGroup.add(handle);
  });

  // Left steel legs
  [-0.42, 0.42].forEach((lz) => {
    const dLeg = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.92, 0.08), deskMetalMat);
    dLeg.position.set(-0.98, 0.46, lz);
    dLeg.castShadow = true;
    deskGroup.add(dLeg);
  });

  // Desktop PC Monitor (straight, realistic widescreen facing directly at the doctor chair!)
  const pcStand = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.06), deskMetalMat);
  pcStand.position.set(-0.15, 1.12, -0.32);
  const pcBase = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.03, 0.26), deskMetalMat);
  pcBase.position.set(-0.15, 1.0, -0.28);
  const pcFrame = new THREE.Mesh(new THREE.BoxGeometry(1.26, 0.72, 0.05), deskMetalMat);
  pcFrame.position.set(-0.15, 1.44, -0.28);
  pcFrame.castShadow = true;
  const pcScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.18, 0.65),
    new THREE.MeshBasicMaterial({ map: createDeskMonitorTexture() })
  );
  pcScreen.position.set(-0.15, 1.44, -0.252);
  deskGroup.add(pcStand, pcBase, pcFrame, pcScreen);

  // Keyboard & Wireless Mouse (centered straight under the monitor)
  const keyboard = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.025, 0.2), stdMat(0x2a2f36, 0.5));
  keyboard.position.set(-0.15, 1.0, 0.16);
  const mouse = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.03, 0.14), stdMat(0xeef0f2, 0.35));
  mouse.position.set(0.28, 1.0, 0.16);
  deskGroup.add(keyboard, mouse);

  // Sleek Laptop on right side
  const lapBase = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.025, 0.34), stdMat(0xbec6cd, 0.3, 0.7));
  lapBase.position.set(0.68, 1.0, 0.12);
  lapBase.rotation.y = -0.3;
  const lapLid = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.32, 0.025), stdMat(0xadb6be, 0.3, 0.7));
  lapLid.position.set(0.73, 1.15, -0.02);
  lapLid.rotation.set(-0.25, -0.3, 0);
  deskGroup.add(lapBase, lapLid);

  // Warm Modern Desk Lamp
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.12, 0.04, 18), stdMat(0xc9a976, 0.3, 0.7));
  lampBase.position.set(-0.88, 1.0, -0.2);
  const lampPole = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.52, 12), stdMat(0x2c3238, 0.4, 0.6));
  lampPole.position.set(-0.88, 1.26, -0.2);
  const lampShade = new THREE.Mesh(
    new THREE.ConeGeometry(0.18, 0.2, 20),
    new THREE.MeshBasicMaterial({ color: 0xfff0cc })
  );
  lampShade.position.set(-0.84, 1.5, -0.18);
  lampShade.rotation.z = -0.2;
  deskGroup.add(lampBase, lampPole, lampShade);

  // Coffee Mug & Medical Folder
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.05, 0.12, 16), stdMat(0xffffff, 0.35));
  mug.position.set(-0.82, 1.045, 0.25);
  const folder = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.025, 0.24), stdMat(0x2ea395, 0.6));
  folder.position.set(0.45, 1.0, -0.28);
  deskGroup.add(mug, folder);

  // Ergonomic Swivel Chair on the front (+Z) side facing straight at the monitor (-Z)
  const chairGroup = new THREE.Group();
  chairGroup.position.set(-0.15, 0, 0.88);
  const cBase = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.4, 0.06, 20), deskMetalMat);
  cBase.position.y = 0.08;
  const cStem = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.52, 14), deskMetalMat);
  cStem.position.y = 0.34;
  const cSeat = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.1, 0.58), stdMat(0x7c8c8a, 0.85));
  cSeat.position.y = 0.62;
  cSeat.castShadow = true;
  const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.68, 0.1), stdMat(0x7c8c8a, 0.85));
  cBack.position.set(0, 0.98, 0.26);
  cBack.castShadow = true;
  chairGroup.add(cBase, cStem, cSeat, cBack);
  deskGroup.add(chairGroup);

  scene.add(deskGroup);

  // Modern Black-Framed Floor-to-Ceiling style Window
  const winGroup = new THREE.Group();
  winGroup.position.set(-3.1, 2.95, -3.34);
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.8, 0.14), stdMat(0x22262b, 0.45, 0.5));
  const winGlass = new THREE.Mesh(new THREE.PlaneGeometry(2.38, 2.58), new THREE.MeshBasicMaterial({ color: 0xcbe8f8 }));
  winGlass.position.z = 0.08;
  const barV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.65, 0.18), stdMat(0x22262b, 0.4, 0.5));
  const barH = new THREE.Mesh(new THREE.BoxGeometry(2.45, 0.06, 0.18), stdMat(0x22262b, 0.4, 0.5));
  barH.position.y = 0.35;
  winGroup.add(winFrame, winGlass, barV, barH);
  scene.add(winGroup);

  // Floating minimalist oak shelf
  const shelf = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 0.38), stdMat(0xc8a982, 0.62));
  shelf.position.set(0.35, 2.15, -3.18);
  shelf.castShadow = true;
  scene.add(shelf);

  // Decorative sleek jars on shelf
  const jar1 = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.26, 16), stdMat(0xffffff, 0.25));
  jar1.position.set(-0.2, 2.32, -3.16);
  const jar2 = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.22, 16), stdMat(0x2ea395, 0.35));
  jar2.position.set(0.02, 2.3, -3.16);
  scene.add(jar1, jar2);

  // Minimalist Eye Chart Poster in matte-black frame
  const posterFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.48, 0.06), stdMat(0x22262b, 0.5));
  posterFrame.position.set(0.42, 3.2, -3.28);
  scene.add(posterFrame);
  const poster = new THREE.Mesh(
    new THREE.PlaneGeometry(1.06, 1.36),
    new THREE.MeshStandardMaterial({ map: createEyeChartTexture(), roughness: 0.65 })
  );
  poster.position.set(0.42, 3.2, -3.245);
  scene.add(poster);

  // Cute Framed Doctor Photo in modern champagne-gold frame
  const docWallCanvas = document.createElement("canvas");
  docWallCanvas.width = 256;
  docWallCanvas.height = 256;
  const docWallCtx = docWallCanvas.getContext("2d");
  docWallCtx.fillStyle = "#f2f4f5";
  docWallCtx.fillRect(0, 0, 256, 256);
  const docWallTex = new THREE.CanvasTexture(docWallCanvas);
  if (THREE.sRGBEncoding !== undefined) docWallTex.encoding = THREE.sRGBEncoding;

  const docFrameGroup = new THREE.Group();
  docFrameGroup.position.set(-0.78, 3.2, -3.26);
  const docFrameBorder = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.96, 0.08), stdMat(0xc9a976, 0.35, 0.65));
  const docFramePic = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.84),
    new THREE.MeshBasicMaterial({ map: docWallTex })
  );
  docFramePic.position.z = 0.045;
  docFrameGroup.add(docFrameBorder, docFramePic);
  scene.add(docFrameGroup);

  // Modern Sleek Vital Monitor on Matte-Black Stand
  const monitorGroup = new THREE.Group();
  monitorGroup.position.set(2.1, 0, -2.0);
  monitorGroup.rotation.y = -0.38;
  const mBase = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.5, 0.07, 24), stdMat(0x262b30, 0.35, 0.6));
  mBase.position.y = 0.035;
  const mPole = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 2.1, 16), stdMat(0x363d45, 0.3, 0.7));
  mPole.position.y = 1.05;
  const mBody = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.12, 0.16), stdMat(0x1f2428, 0.35, 0.55));
  mBody.position.y = 2.15;
  mBody.castShadow = true;
  const mScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.52, 0.94),
    new THREE.MeshBasicMaterial({ map: monitorTexture })
  );
  mScreen.position.set(0, 2.15, 0.09);
  monitorGroup.add(mBase, mPole, mBody, mScreen);
  scene.add(monitorGroup);

  // Modern Minimalist Side Table / Instrument Tray
  const trayGroup = new THREE.Group();
  trayGroup.position.set(-1.75, 0, -0.35);
  const tPole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.12, 16), stdMat(0x2c3238, 0.3, 0.75));
  tPole.position.y = 0.56;
  const tTop = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.07, 0.86), stdMat(0xf7f8f9, 0.2, 0.1));
  tTop.position.y = 1.14;
  tTop.castShadow = true;
  const tRim = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.03, 0.9), stdMat(0x2c3238, 0.4, 0.6));
  tRim.position.y = 1.12;
  const tBottle1 = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.28, 16), stdMat(0x2ea395, 0.22));
  tBottle1.position.set(-0.28, 1.31, -0.15);
  const tBottle2 = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.24, 16), stdMat(0xc9a976, 0.25, 0.5));
  tBottle2.position.set(-0.08, 1.29, -0.2);
  trayGroup.add(tPole, tRim, tTop, tBottle1, tBottle2);
  scene.add(trayGroup);

  // -------------------- MODERN EXAMINATION BED --------------------
  const bedGroup = new THREE.Group();
  bedGroup.position.set(0.35, 0, -0.25);

  const frameMat = stdMat(0x2c3238, 0.42, 0.55);
  const metalMat = stdMat(0xc9a976, 0.32, 0.72); // champagne gold legs!

  [
    [-1.75, -0.8],
    [1.75, -0.8],
    [-1.75, 0.8],
    [1.75, 0.8],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.82, 16), metalMat);
    leg.position.set(lx, 0.48, lz);
    leg.castShadow = true;
    bedGroup.add(leg);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.08, 16), stdMat(0x455a64, 0.6));
    wheel.rotation.x = Math.PI / 2;
    wheel.position.set(lx, 0.11, lz);
    bedGroup.add(wheel);
  });

  const bedFrame = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.18, 1.92), frameMat);
  bedFrame.position.y = 0.86;
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;
  bedGroup.add(bedFrame);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(3.65, 0.32, 1.78), stdMat(0xffffff, 0.88));
  mattress.position.y = 1.1;
  mattress.castShadow = true;
  mattress.receiveShadow = true;
  bedGroup.add(mattress);

  const headboard = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.0, 1.92), frameMat);
  headboard.position.set(1.88, 1.35, 0);
  bedGroup.add(headboard);

  const footboard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.65, 1.92), frameMat);
  footboard.position.set(-1.88, 1.16, 0);
  bedGroup.add(footboard);

  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.24, 1.18), stdMat(0xfffdfc, 0.92));
  pillow.position.set(1.22, 1.34, 0);
  pillow.castShadow = true;
  bedGroup.add(pillow);

  scene.add(bedGroup);

  // Subtle fabric texture for realistic clothing
  function createFabricTexture(baseHex, stripeHex) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = stripeHex;
    for (let y = 0; y < 128; y += 6) {
      ctx.fillRect(0, y, 128, 2);
    }
    for (let x = 0; x < 128; x += 8) {
      ctx.fillRect(x, 0, 1, 128);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    if (THREE.sRGBEncoding !== undefined) tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // -------------------- 3D PATIENT CHARACTER (Connected Hoodie, Hijab & Face Fit) --------------------
  const patientGroup = new THREE.Group();
  patientGroup.position.set(0.35, 1.26, -0.25);

  const patientSkinMat = stdMat(0xf2cfc4, 0.65);
  const patientHairMat = new THREE.MeshStandardMaterial({
    map: createFabricTexture("#1a1b1f", "rgba(255,255,255,0.04)"),
    roughness: 0.9,
    metalness: 0.02,
  });
  const hoodieMat = new THREE.MeshStandardMaterial({
    map: createFabricTexture("#1b1d22", "rgba(255,255,255,0.04)"),
    roughness: 0.9,
    metalness: 0.02,
  });
  const hoodieCuffMat = stdMat(0x2d3138, 0.92);
  const pantsMat = new THREE.MeshStandardMaterial({
    map: createFabricTexture("#7d838b", "rgba(255,255,255,0.08)"),
    roughness: 0.92,
    metalness: 0.02,
  });
  const patientFaceObj = createFaceCanvasTexture(false);
  drawCartoonFace(patientFaceObj, { skin: "#f2cfc4", smile: 0.2 });

  // Clinic blanket pulled down lower so the cream hoodie + black pants are clearly visible!
  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.34, 1.54), stdMat(0x3a646e, 0.92));
  blanket.position.set(-1.12, 0.19, 0);
  blanket.castShadow = true;
  blanket.receiveShadow = true;
  patientGroup.add(blanket);

  const blanketFold = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.38, 1.58), stdMat(0xc8dad6, 0.88));
  blanketFold.position.set(-0.46, 0.21, 0);
  patientGroup.add(blanketFold);

  // Black pants clearly visible from waist down to blanket
  [-0.22, 0.22].forEach((lz) => {
    const leg = makeCapsule(0.16, 0.72, pantsMat);
    leg.rotation.z = Math.PI / 2;
    leg.position.set(-0.14, 0.2, lz);
    patientGroup.add(leg);
  });

  // Realistic Cream Hoodie Torso (rounded chest, shoulders, hood collar, pocket, drawstrings)
  const patientTorsoGroup = new THREE.Group();
  const patientTorso = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.4, 0.96), hoodieMat);
  patientTorso.position.set(0.54, 0.22, 0);
  patientTorso.castShadow = true;
  patientTorso.receiveShadow = true;
  patientTorsoGroup.add(patientTorso);

  // Rounded shoulder cap connecting seamlessly into sleeves and hijab collar
  const shoulderBridge = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 1.12, 20), hoodieMat);
  shoulderBridge.rotation.x = Math.PI / 2;
  shoulderBridge.position.set(0.84, 0.24, 0);
  shoulderBridge.castShadow = true;
  patientTorsoGroup.add(shoulderBridge);

  // Raised cream hoodie collar right behind the black hijab drape
  const hoodieCollar = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.085, 14, 28, Math.PI * 1.4), hoodieCuffMat);
  hoodieCollar.position.set(0.96, 0.34, 0);
  hoodieCollar.rotation.set(Math.PI / 2 - 0.3, 0, Math.PI * 0.8);
  patientTorsoGroup.add(hoodieCollar);

  // Kangaroo front pocket
  const pocket = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 0.56), hoodieCuffMat);
  pocket.position.set(0.28, 0.43, 0);
  patientTorsoGroup.add(pocket);

  // Hoodie ribbed waist hem resting nicely over the black pants
  const waistHem = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.42, 0.98), hoodieCuffMat);
  waistHem.position.set(0.06, 0.22, 0);
  patientTorsoGroup.add(waistHem);

  // Drawstrings (light grey so they stand out cleanly on the black hoodie)
  [-0.085, 0.085].forEach((dz) => {
    const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.38, 8), stdMat(0xcbd0d6, 0.7));
    cord.rotation.z = Math.PI / 2;
    cord.position.set(0.72, 0.43, dz);
    patientTorsoGroup.add(cord);
  });

  patientGroup.add(patientTorsoGroup);

  // Left Hoodie Sleeve
  const leftSleeve = makeCapsule(0.135, 0.64, hoodieMat);
  leftSleeve.rotation.z = Math.PI / 2;
  leftSleeve.rotation.y = 0.1;
  leftSleeve.position.set(0.48, 0.23, -0.59);
  patientGroup.add(leftSleeve);
  const leftCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.08, 16), hoodieCuffMat);
  leftCuff.rotation.z = Math.PI / 2;
  leftCuff.position.set(0.18, 0.23, -0.62);
  patientGroup.add(leftCuff);
  const leftHand = new THREE.Mesh(new THREE.SphereGeometry(0.1, 14, 14), patientSkinMat);
  leftHand.position.set(0.06, 0.22, -0.63);
  patientGroup.add(leftHand);

  // Right Hoodie Sleeve (front side for BP cuff + band-aid)
  const rightSleeve = makeCapsule(0.135, 0.52, hoodieMat);
  rightSleeve.rotation.z = Math.PI / 2;
  rightSleeve.position.set(0.56, 0.23, 0.57);
  patientGroup.add(rightSleeve);

  const rightCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.08, 16), hoodieCuffMat);
  rightCuff.rotation.z = Math.PI / 2;
  rightCuff.position.set(0.3, 0.23, 0.57);
  patientGroup.add(rightCuff);

  // Exposed forearm for BP cuff & cute band-aid
  const patientArm = makeCapsule(0.095, 0.36, patientSkinMat);
  patientArm.rotation.z = Math.PI / 2;
  patientArm.position.set(0.12, 0.23, 0.57);
  patientGroup.add(patientArm);

  const bpCuffMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.148, 0.148, 0.32, 18), stdMat(0x355c72, 0.6));
  bpCuffMesh.rotation.z = Math.PI / 2;
  bpCuffMesh.position.set(0.46, 0.23, 0.57);
  bpCuffMesh.visible = false;
  patientGroup.add(bpCuffMesh);

  const bandaidMesh = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.1), stdMat(0xffb5c8, 0.5));
  bandaidMesh.position.set(0.12, 0.32, 0.59);
  bandaidMesh.rotation.y = 0.18;
  bandaidMesh.visible = false;
  patientGroup.add(bandaidMesh);

  // Fixed Hijab Shoulder Drape & Neck Bridge (anchored to torso so ZERO gap with head!)
  const hijabChestDrape = new THREE.Mesh(new THREE.SphereGeometry(0.44, 24, 18), patientHairMat);
  hijabChestDrape.scale.set(0.75, 0.38, 0.96);
  hijabChestDrape.position.set(0.96, 0.38, 0.02);
  hijabChestDrape.castShadow = true;
  patientGroup.add(hijabChestDrape);

  const hijabNeckWrap = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.32, 0.28, 22), patientHairMat);
  hijabNeckWrap.position.set(1.06, 0.44, 0.03);
  hijabNeckWrap.rotation.z = 0.38;
  patientGroup.add(hijabNeckWrap);

  // Patient Head resting solidly on the hijab neck wrap & pillow, looking right at the Doctor POV!
  const patientHeadGroup = new THREE.Group();
  patientHeadGroup.position.set(1.16, 0.61, 0.05);
  patientHeadGroup.rotation.order = "YXZ";
  patientHeadGroup.rotation.set(-0.36, -0.44, 0.0);

  // Oval head sphere (z-radius ~0.348 so face plane at z=+0.368 sits cleanly outside!)
  const pHeadSphere = new THREE.Mesh(new THREE.SphereGeometry(0.37, 28, 28), patientSkinMat);
  pHeadSphere.scale.set(0.92, 1.05, 0.94);
  pHeadSphere.castShadow = true;
  patientHeadGroup.add(pHeadSphere);

  // Real Face Photo Disc cleanly OUTSIDE the head sphere facing local +Z (toward Doctor!)
  const pFacePlane = new THREE.Mesh(
    new THREE.CircleGeometry(0.32, 48),
    new THREE.MeshBasicMaterial({ map: patientFaceObj.texture })
  );
  pFacePlane.position.set(0, 0.01, 0.368);
  patientHeadGroup.add(pFacePlane);

  // Back of hijab hood covering skull cleanly behind the face
  const pHairBack = new THREE.Mesh(new THREE.SphereGeometry(0.415, 28, 28), patientHairMat);
  pHairBack.scale.set(1.03, 1.1, 0.92);
  pHairBack.position.set(0, 0.02, -0.09);
  patientHeadGroup.add(pHairBack);

  // Front scarf frame wrapping smoothly around the photo disc (zero overlap over eyes/mouth!)
  const pHijabWrap = new THREE.Group();
  const hijabArch = new THREE.Mesh(
    new THREE.TorusGeometry(0.345, 0.068, 16, 36, Math.PI * 1.6),
    patientHairMat
  );
  hijabArch.position.set(0, 0.01, 0.29);
  hijabArch.rotation.z = -0.78;
  pHijabWrap.add(hijabArch);

  const hijabChin = new THREE.Mesh(new THREE.SphereGeometry(0.28, 20, 14), patientHairMat);
  hijabChin.scale.set(1.18, 0.42, 0.72);
  hijabChin.position.set(0, -0.34, 0.14);
  pHijabWrap.add(hijabChin);

  pHijabWrap.visible = true;
  patientHeadGroup.add(pHijabWrap);

  const icePackMesh = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.11, 0.2), stdMat(0x7be0ff, 0.25));
  icePackMesh.position.set(0, 0.35, 0.28);
  icePackMesh.visible = false;
  patientHeadGroup.add(icePackMesh);

  const thermoMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.42, 12), stdMat(0xffffff, 0.3));
  thermoMesh.position.set(0.16, -0.14, 0.44);
  thermoMesh.rotation.z = Math.PI / 2 - 0.35;
  thermoMesh.visible = false;
  patientHeadGroup.add(thermoMesh);

  patientGroup.add(patientHeadGroup);
  scene.add(patientGroup);

  // -------------------- FIRST-PERSON 3D DOCTOR HAND (Smooth Natural Skin & Bright Red Nails!) --------------------
  const fpsHandGroup = new THREE.Group();
  const doctorSkinMat = new THREE.MeshStandardMaterial({
    color: 0xc48a68,
    roughness: 0.78,
    metalness: 0.01,
  });
  const redNailMat = new THREE.MeshBasicMaterial({
    color: 0xa60000,
    toneMapped: false,
  });
  const coatMat = stdMat(0xffffff, 0.72);
  const scrubMat = stdMat(0x2a7f78, 0.78);

  // Perfectly straight, aligned forearm sleeve -> cuff -> wrist -> palm -> fingers on ONE axis!
  const fSleeve = makeCapsule(0.105, 2.2, coatMat);
  fSleeve.rotation.x = Math.PI / 2;
  fSleeve.position.set(0, 0, 1.32);

  const fCuff = new THREE.Mesh(new THREE.CylinderGeometry(0.104, 0.104, 0.08, 20), scrubMat);
  fCuff.rotation.x = Math.PI / 2;
  fCuff.position.set(0, 0, 0.22);

  // Straight connected wrist flush with cuff and palm
  const fWrist = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.088, 0.18, 20), doctorSkinMat);
  fWrist.rotation.x = Math.PI / 2;
  fWrist.position.set(0, 0, 0.12);

  // Even, rounded smooth palm
  const fPalm = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.088, 0.19, 24), doctorSkinMat);
  fPalm.rotation.x = Math.PI / 2;
  fPalm.scale.set(1.12, 1.0, 0.42);
  fPalm.position.set(0, 0, -0.01);

  // Knuckle bridge so fingers attach evenly with zero gaps
  const fKnuckles = makeCapsule(0.032, 0.13, doctorSkinMat);
  fKnuckles.rotation.z = Math.PI / 2;
  fKnuckles.position.set(0, 0.0, -0.095);

  // Helper to build a smooth straight finger with a bright glossy red nail!
  function makeFinger(radius, len, x, y, z, rotY = 0) {
    const fg = new THREE.Group();
    const shaft = makeCapsule(radius, len, doctorSkinMat);
    shaft.rotation.x = Math.PI / 2;
    fg.add(shaft);

    const nail = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.96, 12, 12), redNailMat);
    nail.scale.set(0.95, 0.42, 1.45);
    nail.position.set(0, radius * 0.82, -len / 2 - radius * 0.15);
    fg.add(nail);

    fg.position.set(x, y, z);
    fg.rotation.y = rotY;
    return fg;
  }

  // Symmetrical, neatly aligned 4 fingers + natural thumb
  const fIndex  = makeFinger(0.02,  0.125, -0.06,  0, -0.155,  0.02);
  const fMiddle = makeFinger(0.0205,0.138, -0.02,  0, -0.162,  0.0);
  const fRing   = makeFinger(0.02,  0.128,  0.02,  0, -0.157,  0.0);
  const fPinky  = makeFinger(0.0185,0.108,  0.058, 0, -0.146, -0.02);
  const fThumb  = makeFinger(0.0215,0.095, -0.108, 0, -0.065,  0.45);

  fpsHandGroup.add(fSleeve, fCuff, fWrist, fPalm, fKnuckles, fIndex, fMiddle, fRing, fPinky, fThumb);

  // 3D Held Tool Models attached directly to the Doctor's Hand!
  const toolMeshes = {};

  // Thermometer
  const tTherm = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.48, 12), stdMat(0xffffff, 0.2));
  tTherm.rotation.x = Math.PI / 2;
  tTherm.position.set(0, 0.02, -0.28);
  const tTip = new THREE.Mesh(new THREE.SphereGeometry(0.03, 12, 12), stdMat(0xef5b78, 0.3));
  tTip.position.set(0, 0.02, -0.52);
  const thermoGroup = new THREE.Group();
  thermoGroup.add(tTherm, tTip);
  toolMeshes.thermometer = thermoGroup;

  // Stethoscope chest piece (clean sleek disc under the hand — no awkward floating tube!)
  const stethGroup = new THREE.Group();
  const sDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.045, 24), stdMat(0xcfdce3, 0.25, 0.8));
  sDisc.position.set(0, -0.05, -0.18);
  stethGroup.add(sDisc);
  toolMeshes.stethoscope = stethGroup;

  // BP Cuff
  const bpGroup = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.14, 0.22), stdMat(0x355c72, 0.5));
  bpGroup.position.set(0, -0.02, -0.22);
  toolMeshes.bp = bpGroup;

  // Penlight with real PointLight!
  const penGroup = new THREE.Group();
  const pBody = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.38, 12), stdMat(0xffe066, 0.3));
  pBody.rotation.x = Math.PI / 2;
  pBody.position.set(0, 0.03, -0.22);
  const pLight = new THREE.PointLight(0xfff5c0, 2.2, 2.5);
  pLight.position.set(0, 0.03, -0.45);
  penGroup.add(pBody, pLight);
  toolMeshes.penlight = penGroup;

  // Ice Pack
  const iceGroup = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.1, 0.2), stdMat(0x7be0ff, 0.2));
  iceGroup.position.set(0, -0.03, -0.22);
  toolMeshes.icepack = iceGroup;

  // Warm Tea / Medicine Cup
  const teaGroup = new THREE.Group();
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.08, 0.18, 18), stdMat(0xfff6e8, 0.4));
  cup.position.set(0, 0.06, -0.2);
  const liquid = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.02, 16), stdMat(0xc46d3b, 0.2));
  liquid.position.set(0, 0.145, -0.2);
  teaGroup.add(cup, liquid);
  toolMeshes.tea = teaGroup;

  // Band-Aid
  const bandGroup = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.04, 0.11), stdMat(0xffb5c8, 0.5));
  bandGroup.position.set(0, -0.02, -0.2);
  toolMeshes.bandaid = bandGroup;

  // 3D Syringe / Injection
  const syringeGroup = new THREE.Group();
  const sBarrel = new THREE.Mesh(
    new THREE.CylinderGeometry(0.032, 0.032, 0.34, 16),
    new THREE.MeshStandardMaterial({ color: 0xeaf6ff, transparent: true, opacity: 0.72, roughness: 0.15 })
  );
  sBarrel.rotation.x = Math.PI / 2;
  sBarrel.position.set(0, 0.01, -0.22);
  const sLiquid = new THREE.Mesh(
    new THREE.CylinderGeometry(0.026, 0.026, 0.2, 14),
    stdMat(0x2ea395, 0.25)
  );
  sLiquid.rotation.x = Math.PI / 2;
  sLiquid.position.set(0, 0.01, -0.25);
  const sPlunger = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 10), stdMat(0xdce2e8, 0.4));
  sPlunger.rotation.x = Math.PI / 2;
  sPlunger.position.set(0, 0.01, 0.02);
  const sNeedle = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.006, 0.22, 8), stdMat(0xd5dde3, 0.2, 0.9));
  sNeedle.rotation.x = Math.PI / 2;
  sNeedle.position.set(0, 0.01, -0.49);
  syringeGroup.add(sBarrel, sLiquid, sPlunger, sNeedle);
  toolMeshes.syringe = syringeGroup;

  Object.values(toolMeshes).forEach((m) => {
    m.visible = false;
    fpsHandGroup.add(m);
  });

  fpsHandGroup.position.set(0.55, 2.0, 0.65);
  scene.add(fpsHandGroup);

  function setHeldTool(toolId) {
    Object.entries(toolMeshes).forEach(([id, mesh]) => {
      mesh.visible = id === toolId;
    });
  }
  setHeldTool(state.selectedTool);

  // -------------------- TARGET ZONES --------------------
  const targetZones = {};
  function makeTargetRing(zoneId, pos, radius = 0.34) {
    const mat = new THREE.MeshBasicMaterial({
      color: 0x2ea395,
      transparent: true,
      opacity: 0.78,
      side: THREE.DoubleSide,
    });
    const ring = new THREE.Mesh(new THREE.RingGeometry(radius * 0.7, radius, 32), mat);
    ring.position.copy(pos);
    ring.userData.zoneId = zoneId;
    ring.visible = false;

    const hit = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.5, 16, 16),
      new THREE.MeshBasicMaterial({ visible: false })
    );
    hit.position.copy(pos);
    hit.userData.zoneId = zoneId;

    scene.add(ring, hit);
    targetZones[zoneId] = { ring, hit, basePos: pos.clone() };
  }

  makeTargetRing("forehead", new THREE.Vector3(1.56, 2.08, -0.08), 0.28);
  makeTargetRing("mouth", new THREE.Vector3(1.48, 1.88, 0.12), 0.26);
  makeTargetRing("chest", new THREE.Vector3(0.84, 1.74, -0.22), 0.4);
  makeTargetRing("arm", new THREE.Vector3(0.62, 1.64, 0.34), 0.34);

  function highlightZones(list) {
    Object.entries(targetZones).forEach(([id, obj]) => {
      obj.ring.visible = list.includes(id);
    });
  }

  // Particles
  const particles = [];
  function spawnBurst3D(worldPos, color = 0xff7597) {
    for (let i = 0; i < 14; i++) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(0.05 + Math.random() * 0.04, 10, 10),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 })
      );
      mesh.position.copy(worldPos);
      const vel = new THREE.Vector3(
        (Math.random() - 0.5) * 1.8,
        1.1 + Math.random() * 1.6,
        (Math.random() - 0.5) * 1.8
      );
      scene.add(mesh);
      particles.push({ mesh, vel, life: 1.0 });
    }
  }

  // -------------------- CUSTOMIZATION & PHOTO LOADING --------------------
  const photoImgs = { doctor: null, patient: null };
  function updateDoctorWallAndHud() {
    const hudImg = $("doctorHudAvatar");
    const fallback = $("brandFallbackIcon");
    const rxImg = $("rxDoctorAvatar");
    if (photoImgs.patient) {
      const wpImg = $("welcomePatientImg");
      if (wpImg) {
        wpImg.src = photoImgs.patient.src;
        wpImg.classList.remove("hidden");
      }
    }

    if (photoImgs.doctor) {
      hudImg.src = photoImgs.doctor.src;
      hudImg.classList.remove("hidden");
      fallback.classList.add("hidden");
      rxImg.src = photoImgs.doctor.src;
      rxImg.classList.remove("hidden");
      const welcomeImg = $("welcomeDoctorImg");
      if (welcomeImg) {
        welcomeImg.src = photoImgs.doctor.src;
        welcomeImg.classList.remove("hidden");
      }
      docWallCtx.drawImage(photoImgs.doctor, 0, 0, 256, 256);
      docWallTex.needsUpdate = true;
      docFrameGroup.visible = true;
    } else {
      hudImg.classList.add("hidden");
      fallback.classList.remove("hidden");
      rxImg.classList.add("hidden");
      docFrameGroup.visible = false;
    }
  }

  function applyCustomization() {
    state.doctorName = ($("doctorNameInput").value || "زينة").trim();
    state.patientName = ($("patientNameInput").value || "شهد").trim();

    $("doctorTag").textContent = `إنتي: د. ${state.doctorName}`;
    $("patientTag").textContent = `المريضة: ${state.patientName}`;

    const dSkin = $("doctorSkinInput").value;
    const pSkin = $("patientSkinInput").value;
    const pHair = $("patientHairColorInput").value;
    const pStyle = $("patientStyleInput").value;

    doctorSkinMat.color.set(dSkin);
    patientSkinMat.color.set(pSkin);
    patientHairMat.color.set(pHair);
    pHijabWrap.visible = pStyle === "hijab";

    drawCartoonFace(patientFaceObj, {
      skin: pSkin,
      smile: state.mood >= 75 ? 1 : 0.2,
      surprised: state.isExamining,
      photoImg: photoImgs.patient,
    });
    updateDoctorWallAndHud();
    updateReportContent();
  }

  function preloadEmbeddedFaces() {
    if (!window.CLINIC_FACES) return;
    if (window.CLINIC_FACES.doctor) {
      const img = new Image();
      img.onload = () => {
        photoImgs.doctor = img;
        $("doctorPhotoClear").classList.remove("hidden");
        applyCustomization();
      };
      img.src = window.CLINIC_FACES.doctor;
    }
    if (window.CLINIC_FACES.patient) {
      const img = new Image();
      img.onload = () => {
        photoImgs.patient = img;
        $("patientPhotoClear").classList.remove("hidden");
        applyCustomization();
      };
      img.src = window.CLINIC_FACES.patient;
    }
  }

  function setupPhotoUpload(inputId, clearId, key) {
    $(inputId).addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          photoImgs[key] = img;
          $(clearId).classList.remove("hidden");
          applyCustomization();
        };
        img.src = String(reader.result || "");
      };
      reader.readAsDataURL(file);
    });
    $(clearId).addEventListener("click", () => {
      photoImgs[key] = null;
      $(inputId).value = "";
      $(clearId).classList.add("hidden");
      applyCustomization();
    });
  }

  // -------------------- GAME LOGIC --------------------
  let patientShake = 0;
  let handPress = 0;

  function loadCase(index) {
    state.caseIndex = index % CASES.length;
    const c = CASES[state.caseIndex];
    state.temp = c.temp;
    state.bpm = c.bpm;
    state.bp = c.bp;
    state.mood = 42;
    state.completed.clear();
    state.selectedTool = "stethoscope";
    setHeldTool("stethoscope");

    bpCuffMesh.visible = false;
    bandaidMesh.visible = false;
    icePackMesh.visible = false;
    thermoMesh.visible = false;
    $("caseLabel").textContent = `حالة #${state.caseIndex + 1}: ${c.title}`;
    $("reportBtn").classList.remove("ready");
    $("quickExamBtn")?.classList.remove("hidden");
    document.querySelectorAll(".tool-card").forEach((b) => {
      b.classList.remove("done");
      b.classList.toggle("selected", b.dataset.tool === "stethoscope");
    });
    highlightZones(TOOLS.stethoscope.targets);
    applyCustomization();
    updateHud();
  }

  function updateHud() {
    const doneReq = REQUIRED_TOOLS.filter((t) => state.completed.has(t)).length;
    $("progressText").textContent = `${doneReq}/${REQUIRED_TOOLS.length}`;
    $("moodFill").style.width = `${Math.min(100, Math.max(10, state.mood))}%`;

    if (doneReq === REQUIRED_TOOLS.length) {
      $("reportBtn").classList.add("ready");
      $("hintBanner").textContent = "🎉 ممتاز يا دكتورة! اضغطي على الروشتة 📄 فوق لتشوفي التشخيص!";
    } else {
      $("hintBanner").textContent = "🖐️ حرّكي الماوس/إصبعك لتحريك إيد الدكتورة واضغطي على الدائرة المضيئة عند المريضة!";
    }
  }

  function updateReportContent() {
    const c = CASES[state.caseIndex];
    const doneReq = REQUIRED_TOOLS.filter((t) => state.completed.has(t)).length;
    $("rxMeta").textContent = `د. ${state.doctorName} • المريضة: ${state.patientName}`;
    $("rxTemp").textContent =
      state.completed.has("thermometer") || state.completed.has("icepack")
        ? `${state.temp.toFixed(1)}°C`
        : "لم يُقس";
    $("rxBpm").textContent = state.completed.has("stethoscope") ? `${state.bpm} BPM` : "لم يُقس";
    $("rxBp").textContent = state.completed.has("bp") ? state.bp : "لم يُقس";
    $("rxSignature").textContent = `د. ${state.doctorName} 💕`;
    $("rxDiagnosis").textContent =
      doneReq >= REQUIRED_TOOLS.length
        ? `تم الشفاء بنسبة 100%! الحالة كانت: ${c.diagnosis}`
        : `تم فحص ${doneReq} من ${REQUIRED_TOOLS.length}. التشخيص المبدئي: ${c.diagnosis}`;
    const list = $("rxAdvice");
    list.innerHTML = "";
    c.advice.forEach((line) => {
      const li = document.createElement("li");
      li.textContent = line;
      list.appendChild(li);
    });
  }

  function projectToScreen(vec3) {
    const p = vec3.clone().project(camera);
    return {
      x: (p.x * 0.5 + 0.5) * viewport.clientWidth,
      y: (-p.y * 0.5 + 0.5) * viewport.clientHeight,
      visible: p.z < 1,
    };
  }

  function performExam(toolId, zoneId) {
    if (state.isExamining || !TOOLS[toolId]) return;
    const tool = TOOLS[toolId];
    const zoneObj = targetZones[zoneId];
    if (!zoneObj) return;

    state.isExamining = true;
    handPress = 1;
    patientShake = 1;
    highlightZones([]);
    applyCustomization();
    playToolSound(toolId);
    showDoctorBubble(tool.doctorLine(state.doctorName, state.patientName), tool.duration + 1600);

    const ring = $("examRing");
    const arc = $("ringArc");
    $("ringEmoji").textContent = tool.emoji;
    ring.classList.remove("hidden");

    const start = performance.now();
    const circ = 201;

    function step(now) {
      const p = Math.min(1, (now - start) / tool.duration);
      const sp = projectToScreen(zoneObj.basePos);
      ring.style.left = `${sp.x}px`;
      ring.style.top = `${sp.y}px`;
      arc.style.strokeDashoffset = String(circ * (1 - p));
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        ring.classList.add("hidden");
        handPress = 0;
        state.isExamining = false;
        finishExam(toolId, zoneObj.basePos);
      }
    }
    requestAnimationFrame(step);
  }

  function finishExam(toolId, worldPos) {
    const tool = TOOLS[toolId];
    state.completed.add(toolId);
    const btn = document.querySelector(`.tool-card[data-tool="${toolId}"]`);
    if (btn) btn.classList.add("done");

    if (toolId === "thermometer") {
      thermoMesh.visible = true;
      setTimeout(() => (thermoMesh.visible = false), 2600);
      spawnBurst3D(worldPos, 0xffd166);
      state.mood += 8;
    } else if (toolId === "stethoscope") {
      spawnBurst3D(worldPos, 0xff6b81);
      state.mood += 10;
    } else if (toolId === "bp") {
      bpCuffMesh.visible = true;
      spawnBurst3D(worldPos, 0x5cc3f2);
      state.mood += 8;
    } else if (toolId === "penlight") {
      spawnBurst3D(worldPos, 0xfff08a);
      state.mood += 6;
    } else if (toolId === "icepack") {
      icePackMesh.visible = true;
      state.temp = 37.0;
      spawnBurst3D(worldPos, 0x7ce8ff);
      state.mood += 18;
    } else if (toolId === "tea") {
      state.bpm = Math.max(76, state.bpm - 18);
      spawnBurst3D(worldPos, 0xff7aa2);
      state.mood += 20;
    } else if (toolId === "bandaid") {
      bandaidMesh.visible = true;
      spawnBurst3D(worldPos, 0xffa6c1);
      state.mood += 12;
    } else if (toolId === "syringe") {
      patientShake = 1.6;
      bandaidMesh.visible = true;
      spawnBurst3D(worldPos, 0x34d1c2);
      state.mood += 6;
    }

    applyCustomization();
    showPatientBubble(tool.patientLine(state.doctorName, state.patientName), 3800);
    updateHud();

    if (REQUIRED_TOOLS.every((t) => state.completed.has(t)) && REQUIRED_TOOLS.includes(toolId)) {
      playTone(523, 0.14, "sine", 0.09, 0.05);
      playTone(659, 0.14, "sine", 0.09, 0.18);
      playTone(784, 0.16, "sine", 0.09, 0.31);
      playTone(1046, 0.32, "sine", 0.1, 0.45);
      spawnBurst3D(new THREE.Vector3(0.9, 2.2, 0), 0xff6b97);
      spawnBurst3D(new THREE.Vector3(0.1, 2.3, 0.2), 0x45f0a8);
      setTimeout(() => {
        showDoctorBubble(DIAGNOSIS_LINE, 6000);
      }, 600);
    }
  }

  // -------------------- FIRST-PERSON HAND TRACKING & RAYCAST --------------------
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2(0, 0);
  const workPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.95);
  const handTargetPos = new THREE.Vector3(0.55, 2.0, 0.65);

  function updateHandTargetFromClient(clientX, clientY) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, camera);
    const hit = new THREE.Vector3();
    if (raycaster.ray.intersectPlane(workPlane, hit)) {
      handTargetPos.x = Math.min(2.2, Math.max(-1.4, hit.x));
      handTargetPos.z = Math.min(1.4, Math.max(-1.1, hit.z));
      handTargetPos.y = handPress ? 1.7 : 2.02;
    }
  }

  renderer.domElement.addEventListener("pointermove", (e) => {
    if (state.activeCam === "overview") return;
    updateHandTargetFromClient(e.clientX, e.clientY);
  });

  renderer.domElement.addEventListener("pointerdown", (e) => {
    if (state.activeCam === "overview" || state.isExamining) return;
    updateHandTargetFromClient(e.clientX, e.clientY);

    if (!state.selectedTool) return;
    const validZones = TOOLS[state.selectedTool].targets;
    const hitObjects = validZones.map((id) => targetZones[id].hit);
    const hits = raycaster.intersectObjects(hitObjects, false);
    if (hits.length > 0) {
      performExam(state.selectedTool, hits[0].object.userData.zoneId);
    } else {
      const pHits = raycaster.intersectObject(patientGroup, true);
      if (pHits.length > 0) {
        performExam(state.selectedTool, validZones[0]);
      } else {
        // Fun quick poke wiggle when tapping empty air/bed
        handPress = 1;
        setTimeout(() => (handPress = 0), 180);
      }
    }
  });

  // -------------------- UI BINDINGS --------------------
  document.querySelectorAll(".tool-card").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (state.isExamining) return;
      const toolId = btn.dataset.tool;
      state.selectedTool = toolId;
      setHeldTool(toolId);
      document.querySelectorAll(".tool-card").forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      highlightZones(TOOLS[toolId].targets);
      if (state.activeCam === "overview") moveCameraTo("pov");
      $("hintBanner").textContent = `🖐️ اضغطي على الدائرة المضيئة عند المريضة لاستخدام ${btn.querySelector(".tool-label").textContent}!`;
    });
  });

  document.querySelectorAll(".cam-btn[data-cam]").forEach((btn) => {
    btn.addEventListener("click", () => moveCameraTo(btn.dataset.cam));
  });

  // Quick "كشف" button: hides immediately on click, runs the exam, and delivers Doctor Zeina's diagnosis!
  $("quickExamBtn")?.addEventListener("click", () => {
    if (state.isExamining) return;
    $("quickExamBtn").classList.add("hidden");
    moveCameraTo("pov");
    state.selectedTool = "stethoscope";
    setHeldTool("stethoscope");
    document.querySelectorAll(".tool-card").forEach((b) => {
      b.classList.toggle("selected", b.dataset.tool === "stethoscope");
    });

    const chestZone = targetZones.chest;
    state.isExamining = true;
    handPress = 1;
    patientShake = 1;
    highlightZones([]);
    applyCustomization();
    playToolSound("stethoscope");
    showDoctorBubble(`ثواني يا ${state.patientName} بكشف عليكي دلوقتي…`, 2200);

    const ring = $("examRing");
    const arc = $("ringArc");
    $("ringEmoji").textContent = "🩺";
    ring.classList.remove("hidden");

    const start = performance.now();
    const duration = 1800;
    const circ = 201;

    function step(now) {
      const p = Math.min(1, (now - start) / duration);
      const sp = projectToScreen(chestZone.basePos);
      ring.style.left = `${sp.x}px`;
      ring.style.top = `${sp.y}px`;
      arc.style.strokeDashoffset = String(circ * (1 - p));
      if (p < 1) {
        requestAnimationFrame(step);
      } else {
        ring.classList.add("hidden");
        handPress = 0;
        state.isExamining = false;
        REQUIRED_TOOLS.forEach((t) => {
          state.completed.add(t);
          const b = document.querySelector(`.tool-card[data-tool="${t}"]`);
          if (b) b.classList.add("done");
        });
        state.temp = 37.0;
        state.mood = 92;
        applyCustomization();
        updateHud();
        spawnBurst3D(chestZone.basePos, 0xff6b81);
        playTone(523, 0.14, "sine", 0.09, 0.05);
        playTone(784, 0.25, "sine", 0.1, 0.2);
        showDoctorBubble(DIAGNOSIS_LINE, 6500);
        showPatientBubble("يعني كل ده طلع تهيؤات يا دكتورة زينة؟ 😭😂", 5500);
      }
    }
    requestAnimationFrame(step);
  });

  function enterClinic() {
    applyCustomization();
    $("welcomeOverlay")?.classList.add("hidden");
    $("setupModal").classList.add("hidden");
    playTone(587, 0.12, "sine", 0.08, 0);
    playTone(880, 0.18, "sine", 0.08, 0.12);
    showPatientBubble(CASES[state.caseIndex].patientIntro, 4400);
    setTimeout(() => {
      showDoctorBubble(`متقلقيش يا ${state.patientName}، إيدي خفيفة خالص 😌`, 3800);
    }, 900);
  }

  $("enterClinicBtn")?.addEventListener("click", enterClinic);
  $("startBtn").addEventListener("click", enterClinic);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Enter" && !$("welcomeOverlay")?.classList.contains("hidden")) {
      enterClinic();
    }
  });

  $("customizeBtn").addEventListener("click", () => $("setupModal").classList.remove("hidden"));
  $("reportBtn").addEventListener("click", () => {
    updateReportContent();
    $("reportModal").classList.remove("hidden");
  });
  $("closeReportBtn").addEventListener("click", () => $("reportModal").classList.add("hidden"));
  $("reportModal").addEventListener("click", (e) => {
    if (e.target === $("reportModal")) $("reportModal").classList.add("hidden");
  });
  $("newCaseBtn").addEventListener("click", () => {
    $("reportModal").classList.add("hidden");
    loadCase(state.caseIndex + 1);
    moveCameraTo("pov");
    showPatientBubble(CASES[state.caseIndex].patientIntro, 4400);
  });
  $("soundBtn").addEventListener("click", () => {
    state.muted = !state.muted;
    $("soundBtn").textContent = state.muted ? "🔇" : "🔊";
  });

  setupPhotoUpload("doctorPhotoInput", "doctorPhotoClear", "doctor");
  setupPhotoUpload("patientPhotoInput", "patientPhotoClear", "patient");

  window.addEventListener("resize", () => {
    const w = Math.max(1, viewport.clientWidth);
    const h = Math.max(1, viewport.clientHeight);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });

  // -------------------- ANIMATION LOOP --------------------
  const clock = new THREE.Clock();
  let monitorTick = 0;

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const elapsed = clock.elapsedTime;

    // Breathing patient
    patientTorso.scale.y = 1 + Math.sin(elapsed * 2.2) * 0.045;
    blanket.scale.y = 1 + Math.sin(elapsed * 2.2) * 0.02;

    // Hilarious Surgeon Simulator wiggle reaction when poked/examined!
    if (patientShake > 0) {
      patientShake = Math.max(0, patientShake - dt * 2.4);
      patientGroup.position.y = 1.26 + Math.sin(elapsed * 32) * 0.025 * patientShake;
    } else {
      patientGroup.position.y = 1.26;
    }

    // Smooth FPS Doctor Hand following mouse/touch!
    const targetY = handPress ? 1.66 : 2.02 + Math.sin(elapsed * 2.6) * 0.025;
    fpsHandGroup.position.x += (handTargetPos.x - fpsHandGroup.position.x) * 0.22;
    fpsHandGroup.position.z += (handTargetPos.z - fpsHandGroup.position.z) * 0.22;
    fpsHandGroup.position.y += (targetY - fpsHandGroup.position.y) * 0.24;
    fpsHandGroup.rotation.x += ((handPress ? -0.14 : 0.0) - fpsHandGroup.rotation.x) * 0.2;
    fpsHandGroup.rotation.z = 0;

    // Subtle POV sway like holding breath
    if (state.activeCam === "pov" && !camTween) {
      camera.position.x = CAM_PRESETS.pov.pos.x + Math.sin(elapsed * 0.9) * 0.035;
      camera.position.y = CAM_PRESETS.pov.pos.y + Math.sin(elapsed * 1.4) * 0.02;
      camera.lookAt(CAM_PRESETS.pov.target);
    }

    // Target rings pulse facing camera
    const pulse = 1 + Math.sin(elapsed * 6) * 0.1;
    Object.values(targetZones).forEach((z) => {
      if (z.ring.visible) {
        z.ring.lookAt(camera.position);
        z.ring.scale.set(pulse, pulse, 1);
      }
    });

    // Particles
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt * 1.25;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.vel.y -= dt * 2.2;
      p.mesh.material.opacity = Math.max(0, p.life);
      if (p.life <= 0) {
        scene.remove(p.mesh);
        particles.splice(i, 1);
      }
    }

    // Smooth camera preset transition
    if (camTween) {
      camTween.t = Math.min(1, camTween.t + dt * 2.4);
      const e = 1 - Math.pow(1 - camTween.t, 3);
      camera.position.lerpVectors(camTween.startPos, camTween.endPos, e);
      controls.target.lerpVectors(camTween.startTarget, camTween.endTarget, e);
      camera.lookAt(controls.target);
      if (camTween.t >= 1) camTween = null;
    } else if (controls.enabled) {
      controls.update();
    }

    // Monitor live ECG
    state.ecgPhase += dt * 3.2;
    monitorTick += dt;
    if (monitorTick > 0.065) {
      drawMonitorScreen();
      monitorTick = 0;
    }

    // Name tag above patient
    const patTagPos = projectToScreen(new THREE.Vector3(1.55, 2.28, -0.25));
    $("patientTag").style.left = `${patTagPos.x}px`;
    $("patientTag").style.top = `${patTagPos.y}px`;
    $("patientTag").style.opacity = patTagPos.visible ? "1" : "0";
    $("doctorTag").style.opacity = "0"; // You ARE the doctor!

    renderer.render(scene, camera);
  }

  // Init
  loadCase(0);
  preloadEmbeddedFaces();
  drawMonitorScreen();
  $("loadingOverlay").classList.add("hidden");
  animate();
})();
