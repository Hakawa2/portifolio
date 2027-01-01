import "@fontsource-variable/space-grotesk";
import "@fontsource/ibm-plex-mono/latin-500.css";
import ponce from "./assets/ponce-solucoes.jpg";
import agendella from "./assets/agendella.jpg";
import help from "./assets/help-acabamentos.jpg";
import studio from "./assets/studio.jpg";

type Case = {
  title: string;
  role: string;
  stack: string[];
  description: string;
  image?: string;
};

const projects: Case[] = [
  {
    title: "Ponce Soluções",
    role: "Site de energia solar",
    image: ponce,
    stack: ["HTML", "CSS", "JavaScript"],
    description:
      "Criei uma apresentação interativa para explicar como as placas solares e a bateria alimentam uma casa ao longo do dia.",
  },
  {
    title: "Agendella",
    role: "Agendamento para estética",
    image: agendella,
    stack: [
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Supabase",
      "Three.js",
      "Vite",
    ],
    description:
      "Desenvolvi a experiência de agendamento da Rhay Silva. A cliente escolhe o serviço e o horário disponível, e a profissional administra a agenda pelo celular.",
  },
  {
    title: "Help Acabamentos",
    role: "Redesign de site",
    image: help,
    stack: ["HTML", "CSS", "JavaScript"],
    description:
      "Redesenhei o site de obras e marmoraria que estava no Wix, dando destaque aos ambientes entregues e ao pedido de orçamento.",
  },
  {
    title: "Studio Thay Silva",
    role: "Arquitetura e construção",
    image: studio,
    stack: ["TypeScript", "Three.js", "Sass", "Vite"],
    description:
      "Usei o movimento da página para mostrar a passagem da planta baixa ao ambiente em 3D e organizei os projetos em uma galeria.",
  },
];

const bank: Case[] = [
  {
    title: "Open Finance",
    role: "Refatoração e acessibilidade",
    stack: ["Angular", "RxJS", "Design System"],
    description:
      "Defini padrões de refatoração e acessibilidade para as jornadas de Open Finance. O trabalho da equipe contribuiu para um aumento de cerca de 35% na conversão.",
  },
  {
    title: "Itaú Pay e plataforma PaaS",
    role: "Desempenho e WebViews",
    stack: ["WebView", "Next.js", "SSR", "SSG"],
    description:
      "Reduzi em cerca de dois segundos o tempo da etapa de meios de pagamento. Em outra entrega, desenvolvi a primeira WebView da plataforma PaaS com renderização no servidor e geração estática.",
  },
  {
    title: "Pagamentos instantâneos",
    role: "Modernização de front-end",
    stack: ["Angular 12", "Angular 18"],
    description:
      "Migrei a jornada de pagamentos instantâneos do Angular 12 para o 18. Também participei das entregas regulatórias da Fase 3 do Open Finance, incluindo Pix Automático e Pagamentos Inteligentes.",
  },
];

const dialog = document.querySelector("dialog")!;
const detail = document.querySelector("#detalhe")!;
function stack(item: Case) {
  return `<span class="stack"><b>Stack</b>${item.stack.map((tech) => `<span>${tech}</span>`).join("")}</span>`;
}
function render(list: Case[], selector: string) {
  const container = document.querySelector(selector)!;
  for (const item of list) {
    const button = document.createElement("button");
    const preview = item.image
      ? `<img loading="lazy" src="${item.image}" alt="">`
      : "";
    button.setAttribute("aria-haspopup", "dialog");
    button.innerHTML = `${preview}<strong>${item.title} ↗</strong><span>${item.role}</span>${stack(item)}`;
    button.onclick = () => {
      detail.innerHTML = `<small>${item.image ? "Prévia" : "CI&T · Itaú"}</small>
        <h2 id="nome">${item.title}</h2>${preview}
        <p>${item.description}</p>${stack(item)}`;
      dialog.showModal();
      dialog.scrollTop = 0;
    };
    container.append(button);
  }
}
render(projects, ".grid");
render(bank, "#banco");
dialog.onclick = (event) => {
  if (event.target === dialog) dialog.close();
};

const motion = matchMedia("(prefers-reduced-motion: no-preference)");
if (motion.matches) {
  import("gsap").then(({ gsap }) => {
    gsap.matchMedia().add(motion.media, () => {
      gsap.from(".byte", { y: 22, duration: 0.8, ease: "power2.out" });
    });
  });
}
function startRain() {
  if (!motion.matches) return;
  motion.removeEventListener("change", startRain);
  import("./rain").then(({ rain }) =>
    rain(document.querySelector("header")!, motion),
  );
}
motion.addEventListener("change", startRain);
startRain();
