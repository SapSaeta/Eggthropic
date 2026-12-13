import type { PointerEvent as ReactPointerEvent } from "react";
import type { Egg } from "./useCollection";

export const reduced = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Pointer capture keeps mouse, stylus and touch on the same path. Only the
// shell itself blocks vertical scrolling on touch devices.
export function lift(
  event: ReactPointerEvent,
  egg: Egg,
  move: (egg: Egg, index: number) => void,
) {
  if (!event.isPrimary || event.button !== 0) return;
  const origin =
    (event.target as HTMLElement).closest<HTMLElement>("[data-id]") ??
    (event.currentTarget as HTMLElement);
  const source = origin.querySelector<HTMLElement>(".shell");
  if (!source) return;
  const x = event.clientX,
    y = event.clientY,
    id = event.pointerId;
  let ghost: HTMLElement | undefined,
    target: HTMLElement | null = null,
    frame = 0;
  let clientX = x,
    clientY = y;
  function track() {
    const hit =
      document
        .elementFromPoint(clientX, clientY)
        ?.closest<HTMLElement>("[data-drop]") ?? null;
    if (target !== hit) {
      target?.removeAttribute("data-hover");
      target = hit;
      target?.setAttribute("data-hover", "true");
    }
  }
  function scroll() {
    const shift = clientY < 85 ? -11 : clientY > innerHeight - 65 ? 11 : 0;
    if (shift) {
      window.scrollBy({ top: shift, behavior: "instant" });
      track();
    }
    frame = requestAnimationFrame(scroll);
  }
  function drag(e: PointerEvent) {
    if (e.pointerId !== id) return;
    if (!ghost) {
      if (Math.hypot(e.clientX - x, e.clientY - y) < 6) return;
      ghost = source!.cloneNode(true) as HTMLElement;
      ghost.classList.add("carried");
      document.body.append(ghost);
      origin.setPointerCapture(id);
      document.body.classList.add("carrying");
      origin.classList.add("lifted");
      frame = requestAnimationFrame(scroll);
    }
    clientX = e.clientX;
    clientY = e.clientY;
    ghost.style.transform =
      "translate3d(" +
      (clientX - 33) +
      "px," +
      (clientY - 48) +
      "px,0) rotate(" +
      Math.max(-15, Math.min(15, e.movementX)) +
      "deg)";
    track();
  }
  function end(e?: PointerEvent) {
    if (e && e.pointerId !== id) return;
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", drag);
    window.removeEventListener("pointerup", end);
    window.removeEventListener("pointercancel", end);
    window.removeEventListener("blur", cancel);
    window.removeEventListener("keydown", escape);
    if (!ghost) return;
    origin.classList.remove("lifted");
    document.body.classList.remove("carrying");
    target?.removeAttribute("data-hover");
    const block = (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
    };
    window.addEventListener("click", block, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", block, true), 0);
    if (target && e?.type === "pointerup")
      move(egg, Number(target.dataset.drop));
    const flying = ghost;
    if (reduced()) {
      flying.remove();
      return;
    }
    const bounds = (
      target && e?.type === "pointerup" ? target : source!
    ).getBoundingClientRect();
    const dest =
      "translate3d(" +
      (bounds.left + bounds.width / 2 - 33) +
      "px," +
      (bounds.top + bounds.height / 2 - 48) +
      "px,0) scale(.38)";
    flying.animate(
      [{ transform: flying.style.transform }, { transform: dest, opacity: 0 }],
      { duration: 285, easing: "cubic-bezier(.25,.78,.28,1)" },
    ).onfinish = () => flying.remove();
  }
  function cancel() {
    end();
  }
  function escape(e: KeyboardEvent) {
    if (e.key === "Escape") cancel();
  }
  window.addEventListener("pointermove", drag);
  window.addEventListener("pointerup", end);
  window.addEventListener("pointercancel", end);
  window.addEventListener("blur", cancel);
  window.addEventListener("keydown", escape);
}
