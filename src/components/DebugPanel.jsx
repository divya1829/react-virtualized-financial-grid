import React, { useEffect, useState } from "react";

export default function DebugPanel({ renderedRows, scrollIndex, totalRows }) {
  const [fps, setFps] = useState(0);

  useEffect(() => {
    let frame = 0;
    let last = performance.now();
    let raf;

    const loop = () => {
      frame++;
      const now = performance.now();

      if (now > last + 1000) {
        setFps(frame);
        frame = 0;
        last = now;
      }

      raf = requestAnimationFrame(loop);
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div
      data-test-id="debug-panel"
      style={{
        position: "fixed",
        top: 10,
        right: 10,
        background: "black",
        color: "lime",
        padding: "12px",
        fontSize: "14px",
        zIndex: 9999,
        borderRadius: "8px",
        width: "220px"
      }}
    >
      <div data-test-id="debug-fps">FPS: {fps}</div>
      <div data-test-id="debug-rendered-rows">
        Rendered Rows: {renderedRows}
      </div>
      <div data-test-id="debug-scroll-position">
        Row {scrollIndex} / {totalRows}
      </div>
    </div>
  );
}