"use client";

import { useEffect, useRef } from "react";

export function PitchCanvas({
  series,
  target,
}: {
  series: number[];
  target?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;
    const w = (c.width = c.clientWidth * 2);
    const h = (c.height = 180);
    ctx.fillStyle = "#152238";
    ctx.fillRect(0, 0, w, h);
    const min = 80;
    const max = 500;
    const y = (hz: number) => h - ((hz - min) / (max - min)) * h;
    if (target) {
      ctx.strokeStyle = "rgba(232,184,74,0.5)";
      ctx.beginPath();
      ctx.moveTo(0, y(target));
      ctx.lineTo(w, y(target));
      ctx.stroke();
    }
    ctx.strokeStyle = "#f6c445";
    ctx.lineWidth = 2;
    ctx.beginPath();
    series.forEach((hz, i) => {
      const x = (i / Math.max(1, series.length - 1)) * w;
      const yy = y(hz || min);
      if (i === 0) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    });
    ctx.stroke();
  }, [series, target]);
  return <canvas ref={ref} className="w-full rounded-2xl sun-ring h-[90px]" />;
}
