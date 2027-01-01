import {
  BufferGeometry,
  Float32BufferAttribute,
  LineBasicMaterial,
  LineSegments,
  PerspectiveCamera,
  Scene,
  WebGLRenderer,
} from "three";

export function rain(host: HTMLElement, motion: MediaQueryList) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("webgl2", { alpha: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  canvas.setAttribute("aria-hidden", "true");
  host.prepend(canvas);
  const scene = new Scene();
  const camera = new PerspectiveCamera(55, 1, 0.1, 20);
  const points = [];
  for (let i = 0; i < 750; i++) {
    const x = Math.random() * 20 - 10,
      y = Math.random() * 14 - 7,
      z = -3 - Math.random() * 5;
    points.push(x, y, z, x + 0.006, y + 0.06, z);
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(points, 3));
  const material = new LineBasicMaterial({
    color: 0x89cfff,
    transparent: true,
    opacity: 0.32,
  });
  const drops = new LineSegments(geometry, material);
  scene.add(drops);
  const resize = new ResizeObserver(() => {
    renderer.setSize(host.clientWidth, host.clientHeight);
    camera.aspect = host.clientWidth / host.clientHeight;
    camera.updateProjectionMatrix();
  });
  resize.observe(host);
  let previous = 0,
    elapsed = 0;
  const observer = new IntersectionObserver(([entry]) => {
    previous = 0;
    renderer.setAnimationLoop(entry.isIntersecting ? frame : null);
  });
  function frame(time: number) {
    if (previous) elapsed += Math.min(60, time - previous);
    previous = time;
    drops.position.y = 2 - elapsed * 0.001;
    renderer.render(scene, camera);
    if (elapsed >= 4000) stop();
  }
  function stop() {
    observer.disconnect();
    resize.disconnect();
    motion.removeEventListener("change", stop);
    renderer.setAnimationLoop(null);
    geometry.dispose();
    material.dispose();
    renderer.dispose();
    canvas.remove();
  }
  if (!motion.matches) return stop();
  observer.observe(host);
  motion.addEventListener("change", stop);
}
