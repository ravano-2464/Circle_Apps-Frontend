import React, { useEffect, useRef } from "react";
import gsap from "gsap";

interface ComponentCircleSvgMotionProps {
  size?: number;
}

const Component_CircleSvgMotion: React.FC<ComponentCircleSvgMotionProps> = ({
  size = 36,
}) => {
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const ctx = gsap.context(() => {
      const outerRing = svg.querySelector(".circle-outer-ring");
      const innerArc = svg.querySelector(".circle-inner-arc");
      const orbitGroup = svg.querySelector(".circle-orbit-group");
      const coreDot = svg.querySelector(".circle-core-dot");

      if (outerRing) {
        gsap.fromTo(
          outerRing,
          { strokeDashoffset: 132 },
          {
            strokeDashoffset: 0,
            duration: 1.1,
            ease: "power3.out",
          }
        );
      }

      if (innerArc) {
        gsap.fromTo(
          innerArc,
          { strokeDashoffset: 82 },
          {
            strokeDashoffset: 0,
            duration: 0.9,
            delay: 0.2,
            ease: "power2.out",
          }
        );
      }

      if (orbitGroup) {
        gsap.to(orbitGroup, {
          rotation: 360,
          duration: 8,
          repeat: -1,
          ease: "none",
          svgOrigin: "24 24",
        });
      }

      if (coreDot) {
        gsap.to(coreDot, {
          scale: 1.25,
          opacity: 0.75,
          duration: 1.4,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
          transformOrigin: "center center",
        });
      }
    }, svgRef);

    return () => ctx.revert();
  }, []);

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Circle Logo"
      style={{ flexShrink: 0 }}
    >
      <defs>
        <linearGradient id="circleGrad" x1="4" y1="4" x2="44" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#04a51e" />
          <stop offset="100%" stopColor="#22c55e" />
        </linearGradient>
      </defs>

      {/* Outer dashed orbital ring */}
      <circle
        className="circle-outer-ring"
        cx="24"
        cy="24"
        r="20"
        stroke="url(#circleGrad)"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray="132"
        strokeDashoffset="0"
      />

      {/* Inner C arc */}
      <path
        className="circle-inner-arc"
        d="M32 15.5A11 11 0 1 0 32 32.5"
        stroke="#22c55e"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="82"
        strokeDashoffset="0"
      />

      {/* Pulsing center node */}
      <circle
        className="circle-core-dot"
        cx="24"
        cy="24"
        r="3.2"
        fill="#04a51e"
      />

      {/* Orbiting satellite dot */}
      <g className="circle-orbit-group">
        <circle cx="24" cy="4" r="2.8" fill="#4ade80" />
      </g>
    </svg>
  );
};

export default Component_CircleSvgMotion;
