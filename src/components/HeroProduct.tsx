import { useEffect, useRef } from "react";
import { asset } from "@/lib/assets";

export function HeroProduct() {
  const stageRef = useRef<HTMLDivElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const image = imageRef.current;
    const shadow = shadowRef.current;
    const headline = document.querySelector<HTMLElement>(".hero-title");
    if (!stage || !image || !shadow || !headline) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const finePointer = window.matchMedia("(pointer: fine)");
    if (reduceMotion.matches || !finePointer.matches) return;

    let frame = 0;
    let lastTime = 0;
    let currentX = 0;
    let currentY = 0;
    let currentDepth = 0;
    let targetX = 0;
    let targetY = 0;
    let targetDepth = 0;
    let velocityX = 0;
    let velocityY = 0;
    let velocityDepth = 0;

    const render = (time: number) => {
      const delta = lastTime ? Math.min((time - lastTime) / 16.667, 2) : 1;
      lastTime = time;
      const stiffness = 0.115;
      const damping = Math.pow(0.72, delta);
      velocityX = (velocityX + (targetX - currentX) * stiffness * delta) * damping;
      velocityY = (velocityY + (targetY - currentY) * stiffness * delta) * damping;
      velocityDepth = (velocityDepth + (targetDepth - currentDepth) * 0.085 * delta) * Math.pow(0.76, delta);
      currentX += velocityX * delta;
      currentY += velocityY * delta;
      currentDepth += velocityDepth * delta;

      image.style.transform = `translate3d(${currentX * 9}px, ${currentY * 6 - currentDepth * 32}px, 0) rotateX(${-currentY * 4}deg) rotateY(${currentX * 7}deg) scale(${1 + currentDepth * 0.018})`;
      headline.style.transform = `translate3d(0, ${currentDepth * 54}px, 0)`;
      shadow.style.transform = `translate3d(${currentX * 5}px, ${4 - currentY * 2 + currentDepth * 8}px, 0) scaleX(${1 - Math.abs(currentY) * 0.035 - currentDepth * 0.08})`;
      shadow.style.opacity = String(0.58 - currentDepth * 0.2);

      const unsettled =
        Math.abs(targetX - currentX) + Math.abs(targetY - currentY) + Math.abs(velocityX) + Math.abs(velocityY) > 0.002 ||
        Math.abs(targetDepth - currentDepth) + Math.abs(velocityDepth) > 0.0005;
      if (unsettled) frame = requestAnimationFrame(render);
      else {
        frame = 0;
        lastTime = 0;
      }
    };

    const start = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };

    const onPointerMove = (event: PointerEvent) => {
      const bounds = stage.getBoundingClientRect();
      targetX = Math.max(-1, Math.min(1, ((event.clientX - bounds.left) / bounds.width - 0.5) * 2));
      targetY = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height - 0.5) * 2));
      velocityX = Math.max(-0.12, Math.min(0.12, velocityX + event.movementX * 0.0007));
      velocityY = Math.max(-0.12, Math.min(0.12, velocityY + event.movementY * 0.0007));
      start();
    };

    const onPointerLeave = () => {
      targetX = 0;
      targetY = 0;
      start();
    };

    const onScroll = () => {
      const bounds = stage.getBoundingClientRect();
      targetDepth = Math.max(0, Math.min(1, -bounds.top / (window.innerHeight * 0.72)));
      start();
    };

    stage.addEventListener("pointermove", onPointerMove);
    stage.addEventListener("pointerleave", onPointerLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      stage.removeEventListener("pointermove", onPointerMove);
      stage.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div className="hero-product" ref={stageRef} aria-label="Momento product study">
      <div className="hero-product-shadow" ref={shadowRef} aria-hidden="true" />
      <img
        ref={imageRef}
        className="hero-product-image"
        src={asset("images/momento-hero-1536.webp")}
        srcSet={`${asset("images/momento-hero-768.webp")} 768w, ${asset("images/momento-hero-1536.webp")} 1536w`}
        sizes="(max-width: 767px) 92vw, 62vw"
        width="1536"
        height="1024"
        alt="Embossed voice card and a petrol-wrapped chocolate gift with a coral ribbon"
        fetchPriority="high"
        draggable="false"
      />
    </div>
  );
}
