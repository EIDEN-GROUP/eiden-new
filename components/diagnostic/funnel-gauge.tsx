import { cn } from "@/lib/utils";

const W = 200;
const H = 160;
const NECK = 22; // half-width of the narrow end
const GAP = 6;

/** Half-width of the funnel at a given height: wide at the top, narrow at the neck. */
const half = (y: number) => W / 2 - ((W / 2 - NECK) * y) / H;

/**
 * The funnel itself, cut into `total` bands. Bands already answered fill with
 * gold, the current one with teal, the rest stay a faint outline; the spout
 * lights up once the request has gone through.
 *
 * Drawn upright; `horizontal` lays it on its side (wide end on the left) for
 * the narrow top bar on phones.
 */
export function FunnelGauge({
  step,
  total,
  done = false,
  tone = "dark",
  horizontal = false,
  className,
}: {
  step: number;
  total: number;
  done?: boolean;
  /** The ground it sits on. */
  tone?: "dark" | "light";
  horizontal?: boolean;
  className?: string;
}) {
  const band = H / total;
  const idle = tone === "dark" ? "fill-canvas/10" : "fill-ink/8";

  return (
    <svg
      viewBox={horizontal ? `0 0 ${H + 26} ${W}` : `0 0 ${W} ${H + 26}`}
      aria-hidden
      className={cn("block", className)}
    >
      <g transform={horizontal ? `rotate(-90) translate(-${W} 0)` : undefined}>
        {Array.from({ length: total }, (_, index) => {
          const y0 = index * band;
          const y1 = (index + 1) * band - GAP;
          const a = half(y0);
          const b = half(y1);
          const points = [
            [W / 2 - a, y0],
            [W / 2 + a, y0],
            [W / 2 + b, y1],
            [W / 2 - b, y1],
          ]
            .map((point) => point.join(","))
            .join(" ");
          const filled = done || index + 1 < step;
          const current = !done && index + 1 === step;
          return (
            <polygon
              key={index}
              points={points}
              className={cn(
                "transition-[fill] duration-500 ease-[var(--ease-brand)]",
                filled ? "fill-gold" : current ? "fill-teal-lt" : idle,
              )}
            />
          );
        })}
        <rect
          x={W / 2 - NECK + 6}
          y={H}
          width={(NECK - 6) * 2}
          height={22}
          rx={4}
          className={cn(
            "transition-[fill] duration-500 ease-[var(--ease-brand)]",
            done ? "fill-gold" : idle,
          )}
        />
      </g>
    </svg>
  );
}
