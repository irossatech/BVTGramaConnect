// The website's scroll animations (GSAP + ScrollTrigger; owner's request, 23 Dec 2026). A download of its own, fetched
// at the visitor's first scroll, touch, key or mouse move (Site.tsx loadMotion), and not at all on 2G or with data saver on.
// Everything it moves is already in place and readable without it: it only adds movement, never content. It wraps and
// removes no element (no pinning, no text splitting), because React owns the page: a scene that stays put uses CSS
// `position: sticky`. The scenes on How it works, For officials and FAQ need no script at all: they are CSS scroll
// animations (public/assets/scenes.css). Sections mark what moves with an `m-…` class. Each section has a movement of its own, used nowhere
// else, and running text and titles stay still (owner's request, 23 Dec 2026).
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/** Starts the page's animations; returns the function that takes them all away again. */
export function startMotion(root: HTMLElement): () => void {
  gsap.registerPlugin(ScrollTrigger);
  const all = (sel: string) => gsap.utils.toArray<HTMLElement>(root.querySelectorAll(sel));
  const one = (sel: string) => root.querySelector<HTMLElement>(sel);
  // An entrance only for what is still below the screen: what is being read never vanishes to come back in.
  const later = (sel: string) => all(sel).filter((e) => e.getBoundingClientRect().top > window.innerHeight * 0.95);

  const mm = gsap.matchMedia();
  mm.add({ move: "(prefers-reduced-motion: no-preference)", wide: "(min-width: 820px)" }, (ctx) => {
    const { move, wide } = ctx.conditions as { move: boolean; wide: boolean };
    const undo: (() => void)[] = [];

    // A day in the village: the moment in the middle of the screen is the one the phone shows.
    const day = one(".m-day");
    if (day) {
      const moments = all(".m-moment"), scenes = all(".m-scene");
      const show = (i: number) => [moments, scenes].forEach((set) => set.forEach((e, k) => e.classList.toggle("is-now", k === i)));
      // The first counts from the top of the page and the last to its end: a quick scroll that jumps over one still ends on it.
      moments.forEach((li, i) => ScrollTrigger.create({ trigger: li, start: i ? "top 55%" : 0, end: i < moments.length - 1 ? "bottom 55%" : "max", onToggle: (t) => t.isActive && show(i) }));
    }
    // Privacy and Terms: the part being read is marked in the list beside it.
    if (wide) {
      const links = all(".m-toc");
      all(".m-part").forEach((e, i) => ScrollTrigger.create({ trigger: e, start: "top 40%", end: "bottom 40%", onToggle: (t) => t.isActive && links.forEach((a, k) => a.classList.toggle("is-now", k === i)) }));
    }
    if (!move) return;

    // Opening: the village drifts slower than the page, the words leave first and the phone comes nearer.
    const hero = one(".m-hero");
    if (hero) {
      const tl = gsap.timeline({ defaults: { ease: "none" }, scrollTrigger: { trigger: hero, start: "top top", end: "bottom top", scrub: true } });
      tl.to(".m-hero-photo", { yPercent: 10, scale: 1.08 }, 0).to(".m-hero-text", { y: wide ? -70 : -30, opacity: 0.15 }, 0);
      // It grows from its lower edge, which must stay behind the ticker: lifted, it left a gap over the ticker.
      if (wide) tl.to(".m-hero-phone", { scale: 1.12, transformOrigin: "50% 100%" }, 0);
      // A mouse moves the photo and the phone a little against each other, for depth.
      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const photo = gsap.quickTo(".m-hero-photo", "x", { duration: 0.9, ease: "power3.out" });
        const phone = gsap.quickTo(".m-hero-phone", "x", { duration: 0.6, ease: "power3.out" });
        const onMove = (e: PointerEvent) => {
          const x = e.clientX / window.innerWidth - 0.5;
          photo(x * -18);
          phone(x * 26);
        };
        hero.addEventListener("pointermove", onMove);
        undo.push(() => hero.removeEventListener("pointermove", onMove));
      }
    }

    // For officials: the ticks are ticked off one by one, quickly.
    later(".m-tick").forEach((e) => gsap.fromTo(e, { strokeDasharray: 1, strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.35, delay: 0.1, ease: "power1.out", clearProps: "strokeDasharray,strokeDashoffset", scrollTrigger: { trigger: e.closest("li"), start: "top 82%", once: true } }));
    // Download: the drum's waves spread.
    const drum = one(".m-drum");
    if (drum) gsap.from(".m-wave", { scale: 0.2, opacity: 0, transformOrigin: "50% 50%", stagger: 0.12, ease: "none", scrollTrigger: { trigger: drum, start: "top 90%", end: "top 40%", scrub: 0.5 } });
    // Need a login?: the blue pours in from the button's side.
    later(".m-fill").forEach((e) => gsap.fromTo(".m-pool", { clipPath: "circle(8% at 92% 50%)" }, { clipPath: "circle(145% at 92% 50%)", duration: 1.2, ease: "power2.inOut", clearProps: "clipPath", scrollTrigger: { trigger: e, start: "top 80%", once: true } }));
    return () => undo.forEach((f) => f());
  }, root);

  return () => mm.revert();
}
