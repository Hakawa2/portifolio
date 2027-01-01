type Paint = (points: Float32Array, width: number, height: number) => void;

// Each streak uses two vertices in normalized screen coordinates.
async function painter(
  canvas: HTMLCanvasElement,
  count: number,
): Promise<Paint | null> {
  const gl = innerWidth > 800 && canvas.getContext("webgl2", { alpha: true });
  if (gl) {
    const {
      BufferGeometry,
      BufferAttribute,
      LineBasicMaterial,
      LineSegments,
      OrthographicCamera,
      Scene,
      WebGLRenderer,
    } = await import("three");
    const renderer = new WebGLRenderer({ canvas, context: gl, alpha: true });
    const camera = new OrthographicCamera(0, 1, 1, 0, 0, 2);
    camera.position.z = 1;
    const scene = new Scene();
    const geometry = new BufferGeometry();
    const vertices = new BufferAttribute(new Float32Array(count * 6), 3);
    geometry.setAttribute("position", vertices);
    const lines = new LineSegments(
      geometry,
      new LineBasicMaterial({
        color: 0x94dcff,
        transparent: true,
        opacity: 0.46,
      }),
    );
    lines.frustumCulled = false;
    scene.add(lines);
    return (points, w, h) => {
      if (canvas.width !== w || canvas.height !== h)
        renderer.setSize(w, h, false);
      vertices.copyArray(points);
      vertices.needsUpdate = true;
      renderer.render(scene, camera);
    };
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  return (points, w, h) => {
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = "rgba(148,220,255,.46)";
    ctx.beginPath();
    for (let i = 0; i < points.length; i += 6) {
      ctx.moveTo(points[i] * w, (1 - points[i + 1]) * h);
      ctx.lineTo(points[i + 3] * w, (1 - points[i + 4]) * h);
    }
    ctx.stroke();
  };
}

export async function rain(host: HTMLElement, motion: MediaQueryList) {
  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  const count = Math.min(650, Math.round(host.clientWidth * 0.45));
  const paint = await painter(canvas, count);
  if (!paint) return;
  host.prepend(canvas);
  const button = document.createElement("button");
  button.className = "rain-toggle";
  host.append(button);
  const drops = Array.from({ length: count }, () => ({
    x: Math.random(),
    y: Math.random() * 1.04 - 0.04,
    depth: Math.random() ** 2,
  }));
  const points = new Float32Array(count * 6);
  let visible = false,
    paused = false,
    last = 0,
    request = 0;
  function frame(now: number) {
    request = requestAnimationFrame(frame);
    if (now - last < 32) return;
    const dt = last ? Math.min(now - last, 65) / 1000 : 0;
    last = now;
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    const wind = 0.14 + 0.035 * Math.sin(now / 1700);
    drops.forEach((drop, i) => {
      const distance = dt * (290 + drop.depth * 540);
      drop.y -= distance / h;
      drop.x = (drop.x + 1 - (distance * wind) / w) % 1;
      if (drop.y < -0.04) {
        drop.y += 1.04;
        drop.x = Math.random();
      }
      const length = 5 + 15 * drop.depth;
      const j = i * 6;
      points[j] = drop.x;
      points[j + 1] = drop.y;
      points[j + 3] = drop.x + (length * wind) / w;
      points[j + 4] = drop.y + length / h;
    });
    paint!(points, w, h);
  }
  function sync() {
    cancelAnimationFrame(request);
    last = 0;
    button.hidden = canvas.hidden = !motion.matches;
    button.textContent = paused ? "▷ Retomar chuva" : "Ⅱ Pausar chuva";
    if (visible && !document.hidden && motion.matches && !paused)
      request = requestAnimationFrame(frame);
  }
  button.onclick = () => {
    paused = !paused;
    sync();
  };
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(host);
  sync();
}
