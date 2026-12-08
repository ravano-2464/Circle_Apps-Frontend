import React, { useEffect, useRef } from "react";
import gsap from "gsap";

interface ComponentGsapSvgIconProps {
  children: React.ReactNode;
  active?: boolean;
  triggerKey?: unknown;
}

const Component_GsapSvgIcon: React.FC<ComponentGsapSvgIconProps> = ({
  children,
  active = false,
  triggerKey,
}) => {
  const wrapRef = useRef<HTMLSpanElement | null>(null);

  const runDrawMotion = (el: HTMLSpanElement, isInteraction = false) => {
    const svg = el.querySelector("svg");
    if (!svg) return;

    const shapes = svg.querySelectorAll<SVGGeometryElement>(
      "path, circle, rect, line, polyline, polygon"
    );

    shapes.forEach((shape) => {
      try {
        if (typeof shape.getTotalLength === "function") {
          const len = shape.getTotalLength();
          if (len > 0 && Number.isFinite(len)) {
            gsap.set(shape, {
              strokeDasharray: len,
              strokeDashoffset: len,
            });
            gsap.to(shape, {
              strokeDashoffset: 0,
              duration: isInteraction ? 0.45 : 0.65,
              ease: "power2.out",
              clearProps: "strokeDasharray,strokeDashoffset",
            });
          }
        }
      } catch {
        // Ignore shapes that do not support getTotalLength
      }
    });

    gsap.fromTo(
      svg,
      { scale: isInteraction ? 0.8 : 0.88, rotate: isInteraction ? -8 : 0 },
      {
        scale: 1,
        rotate: 0,
        duration: 0.4,
        ease: "back.out(2)",
        transformOrigin: "center center",
      }
    );
  };

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ctx = gsap.context(() => {
      runDrawMotion(el, Boolean(active));
    }, wrapRef);
    return () => ctx.revert();
  }, [active, triggerKey]);

  const handleMouseEnter = () => {
    const el = wrapRef.current;
    if (!el) return;
    runDrawMotion(el, true);
  };

  return (
    <span
      ref={wrapRef}
      onMouseEnter={handleMouseEnter}
      style={{ display: "inline-flex", alignItems: "center", justifyContent: "center" }}
    >
      {children}
    </span>
  );
};

export default Component_GsapSvgIcon;
