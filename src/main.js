import "./style.css";
import "lenis/dist/lenis.css";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { createScene } from "./scene.js";

gsap.registerPlugin(ScrollTrigger);

const canvas = document.querySelector("#webgl");
const { setScroll } = createScene(canvas);

const lenis = new Lenis({
  lerp: 0.075,
  autoRaf: true,
  smoothWheel: true,
});

lenis.on("scroll", ScrollTrigger.update);
ScrollTrigger.defaults({ scroller: document.documentElement });

function updateProgress() {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  const progress = max > 0 ? window.scrollY / max : 0;
  setScroll(progress);
}

lenis.on("scroll", updateProgress);
updateProgress();

gsap.utils.toArray(".reveal").forEach((el, i) => {
  gsap.to(el, {
    opacity: 1,
    y: 0,
    duration: 1.05,
    ease: "power3.out",
    delay: Math.min(i * 0.03, 0.3),
    scrollTrigger: {
      trigger: el,
      start: "top 88%",
    },
  });
});

document.querySelectorAll('a[href^="#"]').forEach((link) => {
  link.addEventListener("click", (event) => {
    const id = link.getAttribute("href");
    if (!id || id === "#") return;
    const target = document.querySelector(id);
    if (!target) return;
    event.preventDefault();
    lenis.scrollTo(target, { offset: -24, duration: 1.2 });
  });
});
