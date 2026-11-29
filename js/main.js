/* ==========================================================================
   Göz Teması — etkileşimler
   ========================================================================== */
(() => {
  "use strict";

  const CONFIG = window.CONFIG || {};
  const WORKS = window.WORKS || [];
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const roman = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV", "XVI", "XVII", "XVIII", "XIX", "XX"];
  const pad2 = (n) => String(n).padStart(2, "0");
  const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const verticalMQ = matchMedia("(max-width: 820px), (max-height: 520px)");

  document.documentElement.classList.add("js");

  const img = (id, large) => `assets/works/${id}${large ? "" : "-sm"}.jpg`;
  const metaLine = (w) => [w.technique, w.size, w.year].filter(Boolean).join(" · ");
  const statusText = (w) => (w.forSale ? "Edinilebilir" : "Sanatçının koleksiyonunda");

  /* ------------------------------------------------------------------
     Ortak içerik
  ------------------------------------------------------------------ */
  $$("[data-count]").forEach((el) => (el.textContent = WORKS.length));
  $$("[data-email]").forEach((a) => {
    a.textContent = CONFIG.email;
    a.href = `mailto:${CONFIG.email}`;
  });
  $("#year").textContent = new Date().getFullYear();
  if (CONFIG.instagram) {
    $("#igWrap").innerHTML = ` <a href="${esc(CONFIG.instagram)}" target="_blank" rel="noopener">Instagram</a>`;
  }

  /* ------------------------------------------------------------------
     Salonu inşa et
  ------------------------------------------------------------------ */
  const track = $("#hallTrack");
  const endBay = $("#hallEnd");
  const restAfter = Math.ceil(WORKS.length / 2); // yarıda bir "eşik" duvarı

  const benchSVG = `
    <svg class="bench" viewBox="0 0 400 90" aria-hidden="true">
      <rect x="0" y="0" width="400" height="16" rx="2" fill="currentColor"/>
      <rect x="0" y="14" width="400" height="4" fill="#000" opacity=".4"/>
      <rect x="26" y="16" width="12" height="74" fill="currentColor"/>
      <rect x="362" y="16" width="12" height="74" fill="currentColor"/>
      <rect x="26" y="60" width="348" height="6" fill="currentColor"/>
    </svg>`;

  WORKS.forEach((w, i) => {
    const bay = document.createElement("article");
    bay.className = "bay bay--art";
    bay.dataset.bay = "";
    bay.dataset.index = i;
    bay.style.setProperty("--r", w.ratio || 0.72);
    const smW = Math.round(900 * (w.ratio || 0.72));
    const lgW = Math.round(1530 * (w.ratio || 0.72));
    bay.innerHTML = `
      <div class="spot" aria-hidden="true"></div>
      <div class="fixture" aria-hidden="true"></div>
      <p class="bay__num" aria-hidden="true">${roman[i] || i + 1}</p>
      <div class="hang">
        <button class="art" type="button" data-open="${i}" data-cursor aria-label="${esc(w.title)} — yakından bak ve hikâyesini oku">
          <img src="${img(w.id)}" srcset="${img(w.id)} ${smW}w, ${img(w.id, true)} ${lgW}w"
               sizes="(max-width: 820px) 80vw, calc(56vh * ${w.ratio || 0.72})"
               alt="${esc(w.title)}, Meryem Gür" loading="${i < 2 ? "eager" : "lazy"}" decoding="async" />
          <canvas class="art__canvas" aria-hidden="true"></canvas>
        </button>
      </div>
      <div class="reflect" aria-hidden="true"><img src="${img(w.id)}" alt="" loading="lazy" decoding="async" /></div>
      <div class="label">
        <p class="label__artist">Meryem Gür</p>
        <h3 class="label__title">${esc(w.title)}${w.year ? `<span>, ${esc(w.year)}</span>` : ""}</h3>
        <p class="label__tech">${[w.technique, w.size].filter(Boolean).map(esc).join("<br />")}</p>
        <p class="label__status ${w.forSale ? "is-sale" : ""}"><i></i>${statusText(w)}</p>
        <button class="label__more" type="button" data-open="${i}">Hikâyesini oku <span>→</span></button>
      </div>`;
    track.insertBefore(bay, endBay);

    if (i + 1 === restAfter && WORKS.length > 3) {
      const rest = document.createElement("div");
      rest.className = "bay bay--rest";
      rest.dataset.bay = "";
      rest.innerHTML = `
        <div class="bay__titlewrap">
          <p class="eyebrow">Eşik</p>
          <p class="rest__text">Bir an oturun, gözlerinizi dinlendirin.<br />Buradan sonra karanlık çekiliyor, renk başlıyor.</p>
        </div>
        ${benchSVG}`;
      track.insertBefore(rest, endBay);
    }
  });

  const hall = $("#salon");
  const sticky = $("#hallSticky");
  const floorPlane = $("#floorPlane");
  const hud = $("#hud");
  const hudNum = $("#hudNum");
  const hudTitle = $("#hudTitle");
  const hudBar = $("#hudBar");
  const bays = $$("[data-bay]", track);
  const artBays = $$(".bay--art", track);

  /* ------------------------------------------------------------------
     Fırça darbesiyle yukarıdan aşağıya boyanma motoru (scroll-scrubbed)
  ------------------------------------------------------------------ */
  const mulberry = (seed) => () => {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  // Ham astarlı keten tuval dokusu (128x128 dikişsiz örgü)
  const linenTile = (() => {
    const c = document.createElement("canvas");
    c.width = c.height = 96;
    const g = c.getContext("2d");
    g.fillStyle = "#eae1d2";
    g.fillRect(0, 0, 96, 96);
    const rnd = mulberry(42);
    for (let y = 0; y < 96; y += 2) {
      g.fillStyle = `rgba(115, 98, 76, ${(0.035 + rnd() * 0.045).toFixed(3)})`;
      g.fillRect(0, y, 96, 1);
    }
    for (let x = 0; x < 96; x += 2) {
      g.fillStyle = `rgba(255, 250, 240, ${(0.18 + rnd() * 0.16).toFixed(3)})`;
      g.fillRect(x, 0, 1, 96);
    }
    // doğal keten lif düğümleri
    for (let i = 0; i < 140; i++) {
      const x = Math.floor(rnd() * 96);
      const y = Math.floor(rnd() * 96);
      const w = 2 + Math.floor(rnd() * 8);
      g.fillStyle = rnd() > 0.45 ? "rgba(110, 92, 70, 0.065)" : "rgba(255, 252, 245, 0.22)";
      g.fillRect(x, y, w, 1);
    }
    return c;
  })();

  // Gerçekçi kıl fırça şeridi (dalgalı el hareketi + çatallı kuru fırça kılları)
  const BRUSH_W = 700;
  const BRUSH_H = 190;
  const TIP_LEN = 125;
  const BODY_END = BRUSH_W - TIP_LEN; // 575

  function createBrushSprite(seed) {
    const rnd = mulberry(seed);
    const mask = document.createElement("canvas");
    mask.width = BRUSH_W;
    mask.height = BRUSH_H;
    const g = mask.getContext("2d");

    // Ressamın bilek dalgalanması: düz çizgi yerine doğal kavisler
    const a1 = rnd() * Math.PI * 2;
    const a2 = rnd() * Math.PI * 2;
    const a3 = rnd() * Math.PI * 2;
    const waveTop = (x) =>
      6 * Math.sin((x / BODY_END) * Math.PI * 2.2 + a1) +
      4 * Math.cos((x / BODY_END) * Math.PI * 4.7 + a2);
    const waveBot = (x) =>
      13 * Math.sin((x / BODY_END) * Math.PI * 2.6 + a2) +
      8 * Math.sin((x / BODY_END) * Math.PI * 6.1 + a3) +
      4 * Math.cos((x / BODY_END) * Math.PI * 11.3 + a1);

    // Orta çekirdek: üstü önceki darbeyle tam kaynaşır, altı organik fırça dalgası bırakır
    g.fillStyle = "#000";
    g.beginPath();
    g.moveTo(0, 26 + waveTop(0));
    for (let x = 0; x <= BODY_END - 14; x += 12) g.lineTo(x, 26 + waveTop(x));
    for (let x = BODY_END - 14; x >= 0; x -= 12) g.lineTo(x, BRUSH_H - 42 + waveBot(x));
    g.closePath();
    g.fill();

    // Alt kenar boyunca dışarı taşan kuru fırça kıl izleri (cetvel düzlüğünü tamamen yok eder)
    for (let i = 0; i < 65; i++) {
      const sx = rnd() * (BODY_END - 50);
      const len = 36 + rnd() * 95;
      const sy = BRUSH_H - 44 + waveBot(sx) + (rnd() - 0.3) * 10;
      const ey = BRUSH_H - 36 + waveBot(sx + len) + rnd() * 16;
      g.save();
      g.strokeStyle = "#000";
      g.lineCap = "round";
      g.globalAlpha = 0.45 + rnd() * 0.5;
      g.lineWidth = 1.1 + rnd() * 2.8;
      g.beginPath();
      g.moveTo(sx, sy);
      g.quadraticCurveTo(sx + len * 0.5, (sy + ey) * 0.5 + (rnd() - 0.5) * 6, sx + len, ey);
      g.stroke();
      g.restore();
    }

    // Kıl demetleri (tufts) için doğal kümelenme
    const ph1 = rnd() * Math.PI * 2;
    const ph2 = rnd() * Math.PI * 2;
    const ph3 = rnd() * Math.PI * 2;
    const tuftAt = (ny) => {
      const wave =
        0.52 +
        0.28 * Math.sin(ny * Math.PI * 6.5 + ph1) +
        0.15 * Math.sin(ny * Math.PI * 14 + ph2) +
        0.09 * Math.cos(ny * Math.PI * 25 + ph3);
      const edgeTaper = 1 - Math.pow(Math.abs(ny - 0.5) * 1.82, 2.1) * 0.36;
      return clamp(wave * edgeTaper, 0.14, 1);
    };

    // 150 ayrı fırça kılı (önde çatallı fırça ucu)
    const hairs = 150;
    for (let i = 0; i < hairs; i++) {
      const ny = (i + rnd() * 0.85) / hairs;
      const isEdge = ny < 0.22 || ny > 0.76;
      const reach = (0.18 + 0.82 * tuftAt(ny)) * TIP_LEN * (0.78 + rnd() * 0.28);
      const tipX = BODY_END - 18 + reach;
      const wobble = (rnd() - 0.5) * 6;
      const lw = isEdge ? 1.3 + rnd() * 3.2 : 2.0 + rnd() * 3.6;

      const yAt = (x) => {
        const topY = 18 + waveTop(x);
        const botY = BRUSH_H - 30 + waveBot(x);
        return topY + ny * (botY - topY);
      };

      const yStart = yAt(0);
      const yMid = yAt(BODY_END * 0.52) + wobble;
      const yNeck = yAt(BODY_END - 10) + wobble * 0.55;
      const yTip = yNeck + wobble * 0.9;

      g.save();
      g.strokeStyle = "#000";
      g.lineCap = "round";
      g.globalAlpha = isEdge ? 0.6 + rnd() * 0.4 : 1;
      g.lineWidth = lw;
      g.beginPath();
      const startX = isEdge ? rnd() * 28 : 0;
      g.moveTo(startX, yStart);
      g.quadraticCurveTo(BODY_END * 0.52, yMid, BODY_END - 10, yNeck);
      g.lineTo(tipX - reach * 0.26, (yNeck + yTip) * 0.5);
      g.stroke();

      g.lineWidth = Math.max(0.75, lw * 0.52);
      g.globalAlpha = isEdge ? 0.48 + rnd() * 0.38 : 0.82 + rnd() * 0.18;
      g.beginPath();
      g.moveTo(tipX - reach * 0.30, (yNeck + yTip) * 0.5);
      g.lineTo(tipX, yTip);
      g.stroke();

      if (rnd() > 0.35 && tipX + 14 < BRUSH_W) {
        g.lineWidth = Math.max(0.65, lw * 0.4);
        g.globalAlpha = 0.38 + rnd() * 0.42;
        const skipStart = tipX + 2 + rnd() * 6;
        g.beginPath();
        g.moveTo(skipStart, yTip + wobble * 0.15);
        g.lineTo(skipStart + 4 + rnd() * 12, yTip + wobble * 0.3);
        g.stroke();
      }
      g.restore();
    }
    return mask;
  }

  const brushSprites = [createBrushSprite(101), createBrushSprite(204), createBrushSprite(309), createBrushSprite(412)];

  function createPainter(canvas, ratio = 0.72, seed = 1) {
    if (!canvas || reduceMotion) {
      if (canvas) canvas.style.display = "none";
      return null;
    }
    const W = 360;
    const H = Math.round(W / (ratio || 0.72));
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const pattern = ctx.createPattern(linenTile, "repeat");

    const rnd = mulberry(seed * 97 + 13);
    const dirOffset = seed % 2;
    const PASSES = 7;
    const strokes = Array.from({ length: PASSES }, (_, k) => {
      const edgeFactor = k === 0 || k === PASSES - 1 ? 0.35 : 1;
      const tilt = ((k % 2 === 0 ? -1 : 1) * (0.06 + rnd() * 0.065)) * edgeFactor;
      return {
        yc: ((k + 0.42) / (PASSES - 0.14)) * H,
        bh: H * (0.34 + (rnd() - 0.5) * 0.03),
        dir: (k + dirOffset) % 2 === 0 ? 1 : -1,
        tilt,
        sprite: brushSprites[(k + seed) % brushSprites.length],
      };
    });

    const painter = { canvas, ctx, pattern, W, H, strokes, p: -1 };
    drawPaintState(painter, 0);
    return painter;
  }

  // Fırça bilek ivmesi: başta kararlı temas, ortada akıcı sürüş, sonda yumuşak bitiş
  const easeStroke = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

  function drawPaintState(painter, rawP) {
    if (!painter) return;
    const p = clamp(rawP);
    if (Math.abs(p - painter.p) < 0.002 && !(p === 0 && painter.p !== 0) && !(p === 1 && painter.p !== 1)) return;
    painter.p = p;

    const { canvas, ctx, pattern, W, H, strokes } = painter;
    if (p >= 0.998) {
      canvas.style.opacity = "0";
      return;
    }
    canvas.style.opacity = "1";

    // 1) Ham keten tuval yüzeyini çiz
    ctx.globalCompositeOperation = "source-over";
    ctx.fillStyle = pattern;
    ctx.fillRect(0, 0, W, H);

    // Şasi (kasnak) iç kenar hafif gölgesi — gerçek gerilmiş tuval derinliği
    ctx.strokeStyle = "rgba(70, 56, 38, 0.12)";
    ctx.lineWidth = 2;
    ctx.strokeRect(1, 1, W - 2, H - 2);
    const bev = ctx.createLinearGradient(0, 0, 0, H);
    bev.addColorStop(0, "rgba(255, 252, 244, 0.22)");
    bev.addColorStop(0.06, "rgba(0, 0, 0, 0)");
    bev.addColorStop(0.94, "rgba(0, 0, 0, 0)");
    bev.addColorStop(1, "rgba(50, 38, 24, 0.12)");
    ctx.fillStyle = bev;
    ctx.fillRect(0, 0, W, H);

    if (p <= 0.001) return;

    // 2) Yukarıdan aşağıya 7 fırça darbesiyle keten katmanı silerek alttaki eseri ortaya çıkar
    const n = strokes.length;
    const overlap = 0.34;
    const step = 1 / (n - (n - 1) * overlap);
    const dur = step / (1 - overlap);

    ctx.globalCompositeOperation = "destination-out";
    for (let k = 0; k < n; k++) {
      const rawU = clamp((p - k * step) / dur);
      if (rawU <= 0) break;
      const u = easeStroke(rawU);
      const s = strokes[k];

      ctx.save();
      ctx.translate(W * 0.5, s.yc);
      ctx.rotate(s.tilt);
      if (s.dir < 0) ctx.scale(-1, 1);

      // Fırça şeridini uzatmadan gerçek kıl oranıyla tuval boyunca kaydır
      const scaleX = (W + 150) / BODY_END;
      const drawW = BRUSH_W * scaleX;
      const tipSpan = TIP_LEN * scaleX;
      const tipX = -W * 0.5 - 10 + u * (W + tipSpan + 52);
      ctx.drawImage(s.sprite, tipX - drawW, -s.bh * 0.5, drawW, s.bh);
      ctx.restore();
    }
    ctx.globalCompositeOperation = "source-over";
  }

  const hallPainters = artBays.map((b, i) =>
    createPainter($(".art__canvas", b), WORKS[i]?.ratio || 0.72, i + 1)
  );
  let availPainters = [];

  /* ------------------------------------------------------------------
     Fuaye — kaydırdıkça açılan çift kanatlı galeri kapısı
  ------------------------------------------------------------------ */
  const foyer = $("#foyer");
  const portal = $("#portal");
  const nav = $("#nav");
  const navLinks = $$(".nav__links a", nav);
  const sections = ["#salon", "#sanatci", "#edinme"].map((s) => $(s)).filter(Boolean);
  const footer = $(".footer");

  const smooth = (x) => x * x * (3 - 2 * x);
  const rangeStep = (a, b, v) => smooth(clamp((v - a) / (b - a)));

  let baseHalfInnerW = 120;
  let portalMaxZoom = 8;

  function measureDoor() {
    if (!portal) return;
    // Sıfır kaydırma ve merkezlenmiş konumda kapı ölçüsünü al
    const prevShift = foyer.style.getPropertyValue("--shift");
    const prevZoom = foyer.style.getPropertyValue("--zoom");
    foyer.style.setProperty("--shift", "0");
    foyer.style.setProperty("--zoom", "0");
    const r = portal.getBoundingClientRect();
    if (prevShift) foyer.style.setProperty("--shift", prevShift); else foyer.style.removeProperty("--shift");
    if (prevZoom) foyer.style.setProperty("--zoom", prevZoom); else foyer.style.removeProperty("--zoom");

    // Açık kapı kanatlarının iç payını da hesaba katarak tüm ekranı kaplayacak ölçeği hesapla
    const pad = 9;
    baseHalfInnerW = Math.max(36, r.width * 0.40);
    const originY = innerHeight * 0.5;
    const topSpan = Math.max(36, r.height * 0.48 - pad);
    const botSpan = Math.max(36, r.height * 0.52);

    const needX = (innerWidth * 0.5) / baseHalfInnerW;
    const needTop = originY / topSpan;
    const needBot = (innerHeight - originY) / botSpan;
    portalMaxZoom = Math.max(needX, needTop, needBot) * 1.18;
    foyer.style.setProperty("--max-zoom", portalMaxZoom.toFixed(3));
  }

  function updateFoyer() {
    const range = Math.max(1, foyer.offsetHeight - innerHeight);
    const p = clamp(-foyer.getBoundingClientRect().top / range);
    if (reduceMotion) return p;

    const textOut = rangeStep(0.0, 0.22, p);
    const shift = 1 - rangeStep(0.02, 0.34, p);
    const swing = rangeStep(0.0, 0.36, p);
    const zoom = Math.pow(clamp((p - 0.04) / 0.54), 1.75);
    const veil = rangeStep(0.42, 0.64, p);
    const sergiIn = rangeStep(0.48, 0.75, p);
    const sergiBody = rangeStep(0.52, 0.79, p);

    const curScale = 1 + zoom * (portalMaxZoom - 1);
    const doorClip = Math.max(0, innerWidth * 0.5 - baseHalfInnerW * curScale);

    foyer.style.setProperty("--p", p.toFixed(4));
    foyer.style.setProperty("--text-out", textOut.toFixed(4));
    foyer.style.setProperty("--shift", shift.toFixed(4));
    foyer.style.setProperty("--swing", swing.toFixed(4));
    foyer.style.setProperty("--zoom", zoom.toFixed(4));
    foyer.style.setProperty("--veil", veil.toFixed(4));
    foyer.style.setProperty("--sergi-in", sergiIn.toFixed(4));
    foyer.style.setProperty("--sergi-body", sergiBody.toFixed(4));
    foyer.style.setProperty("--door-clip", `${doorClip.toFixed(1)}px`);

    foyer.classList.toggle("is-past-text", p > 0.24);
    foyer.classList.toggle("has-sergi", sergiIn > 0.55);
    return p;
  }

  function updateNav(foyerP) {
    const probeY = 36;
    const fRect = foyer.getBoundingClientRect();
    const hRect = hall.getBoundingClientRect();
    const footRect = footer.getBoundingClientRect();

    let isLight = false;
    let isScrolled = false;

    if (fRect.bottom > probeY) {
      isLight = foyerP > 0.50;
      isScrolled = scrollY > 24 && !isLight;
    } else if ((hRect.top <= probeY && hRect.bottom > probeY) || footRect.top <= probeY) {
      isScrolled = true;
    } else {
      isLight = true;
    }

    nav.classList.toggle("is-light", isLight);
    nav.classList.toggle("is-scrolled", isScrolled);

    const markY = innerHeight * 0.36;
    let activeHref = "";
    if (fRect.bottom > markY) {
      if (foyerP >= 0.52) activeHref = "#sergi";
    } else if (footRect.top > markY) {
      for (const sec of sections) {
        const r = sec.getBoundingClientRect();
        if (r.top <= markY && r.bottom > markY) {
          activeHref = `#${sec.id}`;
          break;
        }
      }
    }
    navLinks.forEach((a) => a.classList.toggle("is-active", a.getAttribute("href") === activeHref));
  }

  function sergiScrollY() {
    if (reduceMotion) return $("#sergi").getBoundingClientRect().top + scrollY;
    const fTop = foyer.getBoundingClientRect().top + scrollY;
    return fTop + (foyer.offsetHeight - innerHeight) * 0.85;
  }

  $$("[data-enter], a[href='#sergi']").forEach((a) =>
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const target = sergiScrollY();
      const dist = Math.abs(target - scrollY);
      smoothScrollTo(target, reduceMotion ? 0 : clamp(dist * 1.15, 900, 2100));
    })
  );

  // Uzun mesafelerde sinematik, yumuşak kaydırma
  let scrollAnim = null;
  function smoothScrollTo(y, duration = 1200) {
    cancelAnimationFrame(scrollAnim);
    if (!duration) return window.scrollTo(0, y);
    const html = document.documentElement;
    const prevBehavior = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    const start = scrollY;
    const t0 = performance.now();
    const step = (t) => {
      const k = clamp((t - t0) / duration);
      const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
      window.scrollTo(0, start + (y - start) * e);
      if (k < 1) scrollAnim = requestAnimationFrame(step);
      else html.style.scrollBehavior = prevBehavior;
    };
    scrollAnim = requestAnimationFrame(step);
    const stop = () => { cancelAnimationFrame(scrollAnim); html.style.scrollBehavior = prevBehavior; };
    addEventListener("wheel", stop, { once: true, passive: true });
    addEventListener("touchstart", stop, { once: true, passive: true });
  }

  /* ------------------------------------------------------------------
     Salon — dikey kaydırma → yatay yürüyüş
  ------------------------------------------------------------------ */
  let vertical = verticalMQ.matches;
  let maxX = 0;
  let curX = 0;
  let hallTop = 0;
  let hallRange = 1;
  let centers = [];

  function layoutHall() {
    vertical = verticalMQ.matches;
    document.documentElement.classList.toggle("is-vertical", vertical);
    if (vertical) {
      hall.style.height = "";
      track.style.transform = "";
      return;
    }
    const trackW = track.scrollWidth;
    maxX = Math.max(0, trackW - innerWidth);
    hall.style.height = `${maxX + innerHeight}px`;
    hallTop = hall.getBoundingClientRect().top + scrollY;
    hallRange = Math.max(1, hall.offsetHeight - innerHeight);
    centers = bays.map((b) => {
      const h = $(".hang", b);
      return b.offsetLeft + (h ? h.offsetLeft + h.offsetWidth / 2 : b.offsetWidth / 2);
    });
  }

  // Sahne spotunu zamana yayarak yumuşakça yak / söndür
  function stepLit(b, target, fastOff = false) {
    let cur = b._lit ?? 0;
    if (reduceMotion) {
      cur = target;
    } else {
      const rate = target > cur ? 0.14 : (fastOff ? 0.32 : 0.14);
      cur += (target - cur) * rate;
      if (Math.abs(target - cur) < 0.004) cur = target;
    }
    b._lit = cur;
    setLit(b, cur);
    return cur !== target;
  }

  function lightHorizontal(x) {
    const mid = x + innerWidth / 2;
    let nearest = -1;
    let best = Infinity;
    let lightsMoving = false;

    bays.forEach((b, i) => {
      const diff = centers[i] - mid;
      const d = Math.abs(diff);

      if (!b.classList.contains("bay--art")) {
        const lit = smooth(clamp(1 - d / (innerWidth * 0.55)));
        if (stepLit(b, lit)) lightsMoving = true;
        return;
      }

      const artIdx = +b.dataset.index;
      if (d < best) { best = d; nearest = artIdx; }

      // 1) Aşama: Tuval sağdan sahneye yerleşirken (+0.58 -> +0.16) fırça darbeleriyle boyanır
      const offset = diff / (innerWidth || 1);
      const paintP = clamp((0.58 - offset) / 0.42);
      drawPaintState(hallPainters[artIdx], paintP);
      b.style.setProperty("--painted", paintP.toFixed(3));

      // 2) Aşama: Çizim %100 bittiğinde ve tablo+etiket sahneye oturduğunda (offset <= +0.155) üst spot tam yanar
      let targetLit = 0;
      if (paintP >= 0.999 && offset <= 0.155) {
        targetLit = rangeStep(0, 0.16, offset - -0.32); // sahnede tam 1.0, sola çıkarken (-0.16..-0.32) yumuşakça söner
      }
      if (stepLit(b, targetLit, paintP < 0.999)) lightsMoving = true;
    });

    return { idx: best < innerWidth * 0.5 ? nearest : -1, lightsMoving };
  }

  function lightVertical() {
    let lightsMoving = false;
    bays.forEach((b) => {
      const h = $(".hang", b) || b;
      const r = h.getBoundingClientRect();
      const cy = r.top + r.height / 2;

      if (!b.classList.contains("bay--art")) {
        const d = Math.abs(cy - innerHeight / 2);
        if (stepLit(b, smooth(clamp(1 - d / (innerHeight * 0.7))))) lightsMoving = true;
        return;
      }

      const artIdx = +b.dataset.index;
      const ny = cy / (innerHeight || 1);
      // 1) Aşama: Tuval aşağıdan sahne merkezine çıkarken (0.90 -> 0.54) boyanır
      const paintP = clamp((0.90 - ny) / 0.36);
      drawPaintState(hallPainters[artIdx], paintP);
      b.style.setProperty("--painted", paintP.toFixed(3));

      // 2) Aşama: Çizim tamamlanıp tablo sahnede konumlandığında (ny <= 0.535) üst spot tam yanar
      let targetLit = 0;
      if (paintP >= 0.999 && ny <= 0.535) {
        targetLit = rangeStep(0, 0.14, ny - 0.16);
      }
      if (stepLit(b, targetLit, paintP < 0.999)) lightsMoving = true;
    });
    return lightsMoving;
  }

  function updateAcquirePaint() {
    if (!availPainters.length) return;
    availPainters.forEach((item, idx) => {
      const r = item.el.getBoundingClientRect();
      if (r.bottom < -100 || r.top > innerHeight + 100) return;
      const cy = r.top + r.height * 0.5;
      const stagger = (idx % 2) * innerHeight * 0.06;
      const paintP = clamp((innerHeight * 0.90 - stagger - cy) / (innerHeight * 0.42));
      drawPaintState(item.painter, paintP);
    });
  }

  function setLit(b, v) {
    const old = +b.dataset.lit || 0;
    if (Math.abs(old - v) > 0.004 || (v === 0 && old !== 0) || (v === 1 && old !== 1)) {
      b.dataset.lit = v;
      b.style.setProperty("--lit", v.toFixed(3));
    }
  }

  let lastIdx = -2;
  function updateHUD(idx, progress) {
    hudBar.style.transform = `scaleX(${progress.toFixed(4)})`;
    if (idx === lastIdx) return;
    lastIdx = idx;
    if (idx < 0) {
      hudNum.textContent = "—";
      hudTitle.textContent = "";
    } else {
      hudNum.textContent = `${pad2(idx + 1)} / ${pad2(WORKS.length)}`;
      hudTitle.textContent = WORKS[idx].title;
    }
  }

  function targetX() {
    return clamp((scrollY - hallTop) / hallRange) * maxX;
  }

  let ticking = false;
  function frame() {
    ticking = false;
    const foyerP = updateFoyer();
    updateNav(foyerP);
    updateAcquirePaint();

    if (vertical) {
      if (lightVertical()) requestTick();
      return;
    }
    const tx = targetX();
    const k = reduceMotion ? 1 : 0.11;
    curX += (tx - curX) * k;
    if (Math.abs(tx - curX) < 0.3) curX = tx;

    track.style.transform = `translate3d(${(-curX).toFixed(2)}px,0,0)`;
    floorPlane.style.setProperty("--fx", `${(-curX).toFixed(1)}px`);
    sticky.parentElement.style.setProperty("--hp", (curX / (maxX || 1)).toFixed(3));
    const { idx, lightsMoving } = lightHorizontal(curX);

    const r = hall.getBoundingClientRect();
    const inHall = r.top <= 1 && r.bottom >= innerHeight - 1;
    hud.classList.toggle("is-on", inHall);
    updateHUD(idx, curX / (maxX || 1));

    if (curX !== tx || lightsMoving) requestTick();
  }
  function requestTick() {
    if (!ticking) { ticking = true; requestAnimationFrame(frame); }
  }

  addEventListener("scroll", requestTick, { passive: true });
  addEventListener("resize", () => { measureDoor(); layoutHall(); requestTick(); });
  verticalMQ.addEventListener?.("change", () => { layoutHall(); requestTick(); });

  // Yatay dokunmatik yüzey kaydırmasını da yürüyüşe çevir
  hall.addEventListener("wheel", (e) => {
    if (vertical || viewerOpen) return;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
      e.preventDefault();
      window.scrollBy(0, e.deltaX);
    }
  }, { passive: false });

  function scrollYForBay(i) {
    const c = centers[bays.indexOf(artBays[i])];
    const x = clamp(c - innerWidth / 2, 0, maxX);
    return hallTop + (x / (maxX || 1)) * hallRange;
  }

  // Klavye ile eserden esere geçiş
  addEventListener("keydown", (e) => {
    if (viewerOpen || vertical) return;
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const r = hall.getBoundingClientRect();
    if (!(r.top <= 2 && r.bottom >= innerHeight - 2)) return;
    if (/input|textarea|select/i.test(document.activeElement?.tagName)) return;
    e.preventDefault();
    const mid = curX + innerWidth / 2;
    const artCenters = artBays.map((b) => centers[bays.indexOf(b)]);
    let target;
    if (e.key === "ArrowRight") target = artCenters.findIndex((c) => c > mid + 20);
    else { for (let i = artCenters.length - 1; i >= 0; i--) if (artCenters[i] < mid - 20) { target = i; break; } }
    if (target == null || target < 0) {
      smoothScrollTo(e.key === "ArrowRight" ? hallTop + hallRange : hallTop, 900);
      return;
    }
    smoothScrollTo(scrollYForBay(target), 900);
  });

  $$("[data-restart]").forEach((a) => a.addEventListener("click", (e) => {
    e.preventDefault();
    smoothScrollTo(vertical ? hall.getBoundingClientRect().top + scrollY : hallTop, reduceMotion ? 0 : 1800);
  }));

  /* ------------------------------------------------------------------
     Yakından bakış ve tablo üstü aydınlatma koreografisi
  ------------------------------------------------------------------ */
  const viewer = $("#viewer");
  const vStage = $(".viewer__stage", viewer);
  const vImg = $("#viewerImg");
  const vArt = $("#viewerArt");
  const loupe = $("#loupe");
  let viewerOpen = false;
  let current = 0;
  let lastFocus = null;
  let lampTimer = null;
  let switchTimer = null;

  function igniteLamp(delay = 140) {
    clearTimeout(lampTimer);
    if (reduceMotion) {
      viewer.classList.add("is-lit");
      return;
    }
    const turnOn = () => {
      lampTimer = setTimeout(() => {
        if (viewerOpen) viewer.classList.add("is-lit");
      }, delay);
    };
    if (vImg.complete && vImg.naturalWidth > 0) turnOn();
    else vImg.addEventListener("load", turnOn, { once: true });
  }

  function fillViewer(i) {
    const w = WORKS[i];
    current = i;
    vImg.src = img(w.id, true);
    vImg.alt = `${w.title}, Meryem Gür`;
    $("#viewerCount").textContent = `Eser ${roman[i] || i + 1} · ${pad2(i + 1)} / ${pad2(WORKS.length)}`;
    $("#viewerTitle").textContent = w.title;
    $("#viewerMeta").textContent = metaLine(w);
    const st = $("#viewerStatus");
    st.className = `viewer__status ${w.forSale ? "is-sale" : ""}`;
    st.innerHTML = `<i></i>${statusText(w)}`;
    $("#viewerPersp").textContent = w.perspective || "";
    $("#viewerStory").innerHTML = (w.story || []).map((p) => `<p>${esc(p)}</p>`).join("");
    $("#viewerActions").innerHTML = w.forSale
      ? `<p>Bu eser orijinal ve tektir. Fiyat ve teslimat bilgisi talep üzerine paylaşılır.</p>
         <button class="btn btn--light" type="button" data-inquire="${esc(w.id)}"><span>Bu eser için talep bırakın</span></button>`
      : `<p>Bu eser şu an sanatçının kişisel koleksiyonunda yer alıyor. Benzer bir çalışma ya da sergileme için sanatçıya yazabilirsiniz.</p>
         <button class="btn btn--light" type="button" data-inquire="genel"><span>Sanatçıya yazın</span></button>`;
    $("#viewerText").scrollTop = 0;
    // komşu eserleri önceden yükle
    [i - 1, i + 1].forEach((n) => {
      const nw = WORKS[(n + WORKS.length) % WORKS.length];
      if (nw) new Image().src = img(nw.id, true);
    });
  }

  function showViewer(i) {
    clearTimeout(switchTimer);
    clearTimeout(lampTimer);

    // Zaten açıksa: üst lambayı kıs, tabloyu değiştir, ardından yeniden aydınlat
    if (viewerOpen) {
      if (i === current) return;
      loupe.classList.remove("is-on");
      viewer.classList.remove("is-lit");
      if (reduceMotion) {
        fillViewer(i);
        viewer.classList.add("is-lit");
      } else {
        switchTimer = setTimeout(() => {
          fillViewer(i);
          void viewer.offsetWidth;
          igniteLamp(90);
        }, 210);
      }
      return;
    }

    viewer.classList.remove("is-lit");
    fillViewer(i);
    viewerOpen = true;
    lastFocus = document.activeElement;
    viewer.hidden = false;
    document.body.style.overflow = "hidden";
    nav.classList.add("is-hidden");
    void viewer.offsetWidth;
    viewer.classList.add("is-open");
    igniteLamp(150);
    $(".viewer__close", viewer).focus({ preventScroll: true });
  }

  function hideViewer() {
    if (!viewerOpen) return;
    clearTimeout(switchTimer);
    clearTimeout(lampTimer);
    viewerOpen = false;
    viewer.classList.remove("is-lit");
    viewer.classList.remove("is-open");
    document.body.style.overflow = "";
    nav.classList.remove("is-hidden");
    setTimeout(() => { if (!viewerOpen) viewer.hidden = true; }, reduceMotion ? 0 : 450);
    if (lastFocus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }

  function openWork(i, push = true) {
    const id = WORKS[i].id;
    const url = `#eser/${id}`;
    if (push && !viewerOpen) history.pushState({ viewer: id }, "", url);
    else history.replaceState({ viewer: id }, "", url);
    showViewer(i);
  }

  function closeWork() {
    if (history.state && history.state.viewer && history.length > 1 && cameFromPush) {
      history.back();
    } else {
      history.replaceState(null, "", location.pathname + location.search);
      hideViewer();
    }
  }

  let cameFromPush = false;
  document.addEventListener("click", (e) => {
    const opener = e.target.closest("[data-open]");
    if (opener) {
      cameFromPush = true;
      openWork(+opener.dataset.open, true);
      return;
    }
    if (e.target.closest("[data-close]")) { closeWork(); return; }
    const inq = e.target.closest("[data-inquire]");
    if (inq) {
      const id = inq.dataset.inquire;
      if (viewerOpen) closeWork();
      // pencere kapanıp sayfa kaydırması serbest kalınca forma git
      let tries = 0;
      const go = () => (viewerOpen && tries++ < 40 ? setTimeout(go, 25) : goToForm(id));
      setTimeout(go, 30);
    }
  });

  $("#viewerPrev").addEventListener("click", () => openWork((current - 1 + WORKS.length) % WORKS.length, false));
  $("#viewerNext").addEventListener("click", () => openWork((current + 1) % WORKS.length, false));

  addEventListener("keydown", (e) => {
    if (!viewerOpen) return;
    if (e.key === "Escape") { e.preventDefault(); closeWork(); }
    else if (e.key === "ArrowRight") openWork((current + 1) % WORKS.length, false);
    else if (e.key === "ArrowLeft") openWork((current - 1 + WORKS.length) % WORKS.length, false);
    else if (e.key === "Tab") {
      // odağı pencere içinde tut
      const f = $$("button, a[href], [tabindex]:not([tabindex='-1'])", viewer).filter((el) => el.offsetParent !== null);
      if (!f.length) return;
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  function syncFromHash() {
    const m = location.hash.match(/^#eser\/([\w-]+)/);
    const i = m ? WORKS.findIndex((w) => w.id === m[1]) : -1;
    if (i >= 0) showViewer(i);
    else hideViewer();
  }
  addEventListener("popstate", () => { cameFromPush = false; syncFromHash(); });

  // Dokunmatik: sağa/sola kaydırarak eser değiştir
  let tsx = 0, tsy = 0;
  vArt.addEventListener("touchstart", (e) => { tsx = e.touches[0].clientX; tsy = e.touches[0].clientY; }, { passive: true });
  vArt.addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - tsx;
    const dy = e.changedTouches[0].clientY - tsy;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      openWork(dx < 0 ? (current + 1) % WORKS.length : (current - 1 + WORKS.length) % WORKS.length, false);
    }
  });

  // Büyüteç ve ışık açısı etkileşimi
  if (finePointer) {
    vArt.classList.add("has-loupe");
    const ZOOM = 2.2;
    const L = 190;
    vStage.addEventListener("mousemove", (e) => {
      if (reduceMotion) return;
      const sr = vStage.getBoundingClientRect();
      const nx = clamp((e.clientX - sr.left) / (sr.width || 1));
      viewer.style.setProperty("--lx", `${(45 + nx * 10).toFixed(1)}%`);
    }, { passive: true });
    vArt.addEventListener("mousemove", (e) => {
      const r = vImg.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      if (x < 0 || y < 0 || x > r.width || y > r.height) { loupe.classList.remove("is-on"); return; }
      loupe.classList.add("is-on");
      loupe.style.backgroundImage = `url("${vImg.currentSrc || vImg.src}")`;
      loupe.style.backgroundSize = `${r.width * ZOOM}px ${r.height * ZOOM}px`;
      loupe.style.backgroundPosition = `${-(x * ZOOM - L / 2)}px ${-(y * ZOOM - L / 2)}px`;
      const ar = vArt.getBoundingClientRect();
      loupe.style.left = `${e.clientX - ar.left - L / 2}px`;
      loupe.style.top = `${e.clientY - ar.top - L / 2}px`;
    });
    vArt.addEventListener("mouseleave", () => loupe.classList.remove("is-on"));
  }

  /* ------------------------------------------------------------------
     Özel imleç ("Yakından bak")
  ------------------------------------------------------------------ */
  if (finePointer && !reduceMotion) {
    const cur = $("#cursor");
    let mx = 0, my = 0, cx = 0, cy = 0, raf = null;
    const loop = () => {
      cx += (mx - cx) * 0.2; cy += (my - cy) * 0.2;
      cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      raf = Math.abs(mx - cx) + Math.abs(my - cy) > 0.3 ? requestAnimationFrame(loop) : null;
    };
    addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      const on = !viewerOpen && !!e.target.closest("[data-cursor]");
      cur.classList.toggle("is-on", on);
      if (!raf) raf = requestAnimationFrame(loop);
    }, { passive: true });
    $$("[data-cursor]").forEach((el) => (el.style.cursor = "none"));
  }

  /* ------------------------------------------------------------------
     Eser edinme
  ------------------------------------------------------------------ */
  const forSale = WORKS.filter((w) => w.forSale);
  const list = $("#availList");
  list.innerHTML = forSale.map((w) => `
    <li class="avail__item">
      <button class="avail__thumb" type="button" data-open="${WORKS.indexOf(w)}" aria-label="${esc(w.title)} — yakından bak">
        <img src="${img(w.id)}" alt="${esc(w.title)}" loading="lazy" decoding="async" />
        <canvas class="avail__canvas" aria-hidden="true"></canvas>
      </button>
      <h3 class="avail__title">${esc(w.title)}</h3>
      <p class="avail__meta">${esc(metaLine(w))}</p>
      <button class="avail__cta" type="button" data-pick="${esc(w.id)}">Talep bırak</button>
    </li>`).join("");

  availPainters = $$(".avail__thumb", list).map((el, idx) => ({
    el,
    painter: createPainter($(".avail__canvas", el), 0.8, 20 + idx),
  }));

  const select = $("#workSelect");
  select.innerHTML =
    `<option value="" disabled selected>Bir eser seçin</option>` +
    forSale.map((w) => `<option value="${esc(w.id)}">${esc(w.title)}</option>`).join("") +
    `<option value="genel">Genel bilgi / özel çalışma talebi</option>`;

  function goToForm(id) {
    if (id && [...select.options].some((o) => o.value === id)) select.value = id;
    const form = $("#inquiryForm");
    const y = form.getBoundingClientRect().top + scrollY - 110;
    smoothScrollTo(y, reduceMotion ? 0 : 1400);
    setTimeout(() => form.querySelector("input[name=name]").focus({ preventScroll: true }), reduceMotion ? 0 : 1450);
  }
  list.addEventListener("click", (e) => {
    const b = e.target.closest("[data-pick]");
    if (b) goToForm(b.dataset.pick);
  });

  const form = $("#inquiryForm");
  const status = $("#formStatus");
  const say = (msg, err) => { status.textContent = msg; status.classList.toggle("is-error", !!err); };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form));
    $$(".field", form).forEach((f) => f.classList.remove("is-invalid"));
    const bad = [];
    if (!data.name || data.name.trim().length < 2) bad.push("name");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email || "")) bad.push("email");
    if (!data.work) bad.push("work");
    if (bad.length) {
      bad.forEach((n) => form.elements[n].closest(".field").classList.add("is-invalid"));
      form.elements[bad[0]].focus();
      say("Lütfen işaretli alanları kontrol edin.", true);
      return;
    }
    const work = WORKS.find((w) => w.id === data.work);
    const workName = work ? work.title : "Genel bilgi / özel çalışma";
    const subject = `Eser talebi — ${workName}`;
    const body = [
      `Merhaba Meryem Hanım,`,
      ``,
      `“${workName}” ${work ? "adlı eserinizle ilgileniyorum." : "hakkında bilgi almak istiyorum."}`,
      data.message ? `\n${data.message.trim()}\n` : ``,
      `Ad Soyad: ${data.name.trim()}`,
      `E-posta: ${data.email.trim()}`,
      data.phone ? `Telefon: ${data.phone.trim()}` : ``,
      ``,
      `— meryemgur.com üzerinden gönderildi`,
    ].filter((l, i, a) => !(l === "" && a[i - 1] === "")).join("\n");

    if (CONFIG.formEndpoint) {
      say("Gönderiliyor…");
      try {
        const res = await fetch(CONFIG.formEndpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json", Accept: "application/json" },
          body: JSON.stringify({ ...data, eser: workName, _subject: subject, _replyto: data.email }),
        });
        if (!res.ok) throw new Error(res.status);
        form.reset();
        say("Teşekkürler. Talebiniz iletildi; en kısa sürede e-posta ile dönüş yapılacak.");
      } catch {
        say(`Gönderilemedi. Lütfen doğrudan ${CONFIG.email} adresine yazın.`, true);
      }
      return;
    }

    location.href = `mailto:${CONFIG.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    say(`E-posta uygulamanız açılıyor. Açılmazsa talebinizi doğrudan ${CONFIG.email} adresine iletebilirsiniz.`);
  });

  /* ------------------------------------------------------------------
     Belirme animasyonları
  ------------------------------------------------------------------ */
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("is-in"); io.unobserve(en.target); } });
  }, { rootMargin: "0px 0px -12% 0px" });
  $$(".reveal").forEach((el) => io.observe(el));

  /* ------------------------------------------------------------------
     Başlat
  ------------------------------------------------------------------ */
  function init() {
    measureDoor();
    layoutHall();
    if (location.hash === "#sergi") window.scrollTo(0, sergiScrollY());
    curX = vertical ? 0 : targetX();
    requestTick();
    if (/^#eser\//.test(location.hash)) syncFromHash();
  }
  init();
  // Yazı tipleri ve görseller yüklendikçe ölçüleri tazele
  document.fonts?.ready.then(() => { layoutHall(); requestTick(); });
  addEventListener("load", () => { measureDoor(); layoutHall(); requestTick(); });
})();
