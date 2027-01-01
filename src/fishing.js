const canal = document.querySelector(".canal");
const button = document.querySelector(".float");
const status = document.querySelector(".catch-status");
const ctx = document.querySelector(".catch").getContext("2d");
const reduced = matchMedia("(prefers-reduced-motion: reduce)");
const pause = document.querySelector("#rain-switch");

// Pixel rows run from the hooked lip down to the tail.
const fish = [
  "     ###     ",
  "    #yyy#    ",
  "   #ywwyy#   ",
  "  #ywwyoo#   ",
  "  #w###oor#  ",
  " #yw#w#woo#  ",
  " #oy###wor#  ",
  " #roowwwoor# ",
  " #royyyyoor# ",
  "##rooyooyor##",
  "#yorowwworoy#",
  "#oo#ywwwor#o#",
  "#r#oyyyyor## ",
  " # #ooyor#   ",
  "    #oor#    ",
  "     #r#     ",
  "    #oyo#    ",
  "   #oyyyo#   ",
  "  #oyo#oyo#  ",
  "  #ro# #or#  ",
  "  ###   ###  ",
];
const colors = { "#": "#100b30", y: "#ffde56", w: "#fffbd1", o: "#ff8124", r: "#eb3752" };
const clamp = n => Math.max(0, Math.min(1, n));
const ease = n => (1 - Math.cos(Math.PI * clamp(n))) / 2;

function drawFish(x, y, phase) {
  fish.forEach((row, j) => {
    const sway = Math.round(Math.sin(phase - j / 5) * (j / 10));
    for (let i = 0; i < row.length; i++) {
      if (row[i] === " ") continue;
      ctx.fillStyle = colors[row[i]];
      ctx.fillRect(Math.round(x) + (i - 6 + sway) * 6, Math.round(y) + j * 6, 6, 6);
    }
  });
}

function splash(progress) {
  if (progress <= 0 || progress >= 1) return;
  for (let i = -6; i <= 6; i++) {
    const height = 35 + (Math.abs(i * 37) % 65);
    const y = 710 - height * 4 * progress * (1 - progress);
    ctx.fillStyle = i % 2 ? "#7affff" : "#27bff5";
    ctx.fillRect(1270 + i * (5 + 17 * progress), Math.round(y), 7, 9);
  }
}

function paint(ms, still) {
  ctx.clearRect(1100, 380, 530, 380);
  const rise = ease((ms - 140) / 530) - ease((ms - 1840) / 520);
  const phase = ms / 65;
  const x = Math.round(1270 + rise * (54 + 18 * Math.sin(ms / 160)));
  const y = Math.round(695 - rise * 205 + (still ? 0 : 6 * Math.sin(phase)));

  ctx.drawImage(patch, 1238, 420);
  ctx.beginPath();
  ctx.moveTo(1305, 414);
  ctx.lineTo(x, y + 47);
  ctx.strokeStyle = "#080b29";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.strokeStyle = "#f8f6ff";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.rect(1100, 380, 530, 331);
  ctx.clip();
  drawFish(x, y + 45, phase);
  ctx.translate(x, y);
  ctx.beginPath();
  ctx.arc(0, 0, 24, 0, 2 * Math.PI);
  ctx.clip();
  ctx.fillStyle = "#fff4d8";
  ctx.fillRect(-24, -24, 48, 48);
  ctx.drawImage(canal, 1246, 671, 48, 38, -24, -24, 48, 38);
  ctx.strokeStyle = "#090924";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();

  const reel = ms - Math.max(0, ms - 680) + Math.max(0, ms - 1840);
  ctx.save();
  ctx.translate(1537, 511);
  ctx.rotate(reel / 52);
  ctx.fillStyle = "#1d1a4d";
  ctx.fillRect(-10, -10, 20, 20);
  ctx.fillStyle = "#56faff";
  ctx.fillRect(-3, -11, 6, 22);
  ctx.restore();
  splash((ms - 160) / 520);
  splash((ms - 2150) / 460);
}

// Sample adjacent pixels once to hide the static line and buoy during the catch.
const patch = document.createElement("canvas");
function preparePatch() {
  patch.width = 88;
  patch.height = 292;
  const brush = patch.getContext("2d");
  if (!brush) return;
  for (let j = 420; j < 668; j++) {
    const lineX = Math.round(1305 - (j - 415) * 0.118);
    brush.drawImage(canal, lineX + 10, j, 19, 1, lineX - 1248, j - 420, 19, 1);
  }
  brush.drawImage(canal, 1308, 662, 65, 50, 0, 242, 65, 50);
  button.hidden = false;
}

if (ctx) {
  ctx.setTransform(1, 0, 0, 1, -1100, -380);
  ctx.imageSmoothingEnabled = false;
  if (canal.complete && canal.naturalWidth) preparePatch();
  else canal.addEventListener("load", preparePatch, { once: true });
  button.addEventListener("click", () => {
    if (button.hasAttribute("aria-disabled")) return;
    button.setAttribute("aria-disabled", "true");
    status.textContent = "O Byte pegou um peixe dourado!";
    const start = performance.now();
    function finish() {
      ctx.clearRect(1100, 380, 530, 380);
      button.removeAttribute("aria-disabled");
      status.textContent = "";
    }
    function frame(now) {
      if (reduced.matches || pause.checked) {
        paint(1000, true);
        setTimeout(finish, 1400);
      } else if (now - start < 2610) {
        paint(now - start, false);
        requestAnimationFrame(frame);
      } else finish();
    }
    requestAnimationFrame(frame);
  });
}
