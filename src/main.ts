import { rain } from "./rain";
import "@fontsource-variable/space-grotesk";
import "@fontsource/ibm-plex-mono/latin-500.css";

const dialog = document.querySelector("dialog")!;
const detail = document.querySelector("#detalhe")!;

// Keep the native disclosure when modal dialogs are unavailable.
if (typeof dialog.showModal === "function") {
  for (const card of document.querySelectorAll("main details")) {
    const summary = card.querySelector<HTMLElement>("summary")!;
    summary.setAttribute("aria-haspopup", "dialog");
    summary.onclick = (event) => {
      const image = summary.querySelector("img");
      const label = document.createElement("small");
      label.textContent = image ? "Prévia" : "CI&T · Itaú";
      const title = document.createElement("h2");
      title.id = "nome";
      title.textContent = summary.querySelector("strong")!.textContent;
      detail.replaceChildren(label, title);
      if (image) detail.append(image.cloneNode());
      detail.append(
        card.querySelector("p")!.cloneNode(true),
        summary.querySelector(".stack")!.cloneNode(true),
      );
      const references = card.querySelector(".references");
      if (references) detail.append(references.cloneNode(true));
      dialog.showModal();
      dialog.scrollTop = 0;
      event.preventDefault();
    };
  }
}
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
rain(document.querySelector("header")!, motion);
