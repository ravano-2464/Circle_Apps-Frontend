import React, { useEffect, useRef, useState } from "react";
import { Box } from "@chakra-ui/react";

interface ILazyVideoProps {
  src: string;
  maxH?: string | number;
  borderRadius?: string;
}

const Component_LazyVideo: React.FC<ILazyVideoProps> = ({
  src,
  maxH = "420px",
  borderRadius = "12px",
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setInView(true);
          observer.disconnect();
        }
      },
      { rootMargin: "200px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <Box
      ref={containerRef}
      borderRadius={borderRadius}
      overflow="hidden"
      bg="blackAlpha.400"
      minH="180px"
    >
      {inView ? (
        <video
          src={src}
          controls
          preload="metadata"
          style={{
            width: "100%",
            maxHeight: typeof maxH === "number" ? `${maxH}px` : maxH,
            borderRadius,
          }}
        />
      ) : null}
    </Box>
  );
};

export default Component_LazyVideo;
