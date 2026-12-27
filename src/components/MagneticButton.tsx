import { useEffect, useRef, type ReactNode } from "react";

type MagneticButtonProps = {
  children: ReactNode;
  onClick: () => void;
  className?: string;
};

export function MagneticButton({ children, onClick, className = "" }: MagneticButtonProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const labelRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const button = buttonRef.current;
    const label = labelRef.current;
    if (!button || !label) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(pointer: fine)").matches) return;

    let frame = 0;
    let x = 0;
    let y = 0;
    let targetX = 0;
    let targetY = 0;
    let velocityX = 0;
    let velocityY = 0;

    const render = () => {
      velocityX = (velocityX + (targetX - x) * 0.14) * 0.68;
      velocityY = (velocityY + (targetY - y) * 0.14) * 0.68;
      x += velocityX;
      y += velocityY;
      button.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      label.style.transform = `translate3d(${x * 0.28}px, ${y * 0.28}px, 0)`;
      const unsettled = Math.abs(targetX - x) + Math.abs(targetY - y) + Math.abs(velocityX) + Math.abs(velocityY) > 0.01;
      if (unsettled) frame = requestAnimationFrame(render);
      else frame = 0;
    };

    const start = () => {
      if (!frame) frame = requestAnimationFrame(render);
    };
    const onMove = (event: PointerEvent) => {
      const bounds = button.getBoundingClientRect();
      targetX = Math.max(-10, Math.min(10, (event.clientX - bounds.left - bounds.width / 2) * 0.16));
      targetY = Math.max(-7, Math.min(7, (event.clientY - bounds.top - bounds.height / 2) * 0.18));
      start();
    };
    const onLeave = () => {
      targetX = 0;
      targetY = 0;
      start();
    };

    button.addEventListener("pointermove", onMove);
    button.addEventListener("pointerleave", onLeave);
    return () => {
      button.removeEventListener("pointermove", onMove);
      button.removeEventListener("pointerleave", onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <button ref={buttonRef} type="button" className={`magnetic-button ${className}`} onClick={onClick}>
      <span ref={labelRef} className="magnetic-button-label">{children}</span>
    </button>
  );
}
