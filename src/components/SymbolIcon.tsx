import { Circle, X } from "lucide-react";
import type { PlayerSymbol } from "@/types/game";

interface SymbolIconProps {
  symbol: PlayerSymbol;
  size?: "sm" | "md" | "lg";
  ghost?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<SymbolIconProps["size"]>, string> = {
  sm: "w-4 h-4",
  md: "w-6 h-6",
  lg: "w-11 h-11 sm:w-14 sm:h-14",
};

const STROKE_WIDTH: Record<NonNullable<SymbolIconProps["size"]>, number> = {
  sm: 3,
  md: 2.75,
  lg: 2.75,
};

/** Renders a styled X or O mark with distinct accent colors. */
export function SymbolIcon({
  symbol,
  size = "md",
  ghost = false,
  className = "",
}: SymbolIconProps) {
  const colorClass =
    symbol === "X"
      ? ghost
        ? "text-cyan-400/25"
        : "text-cyan-400 drop-shadow-[0_0_12px_rgba(34,211,238,0.45)]"
      : ghost
        ? "text-rose-400/25"
        : "text-rose-400 drop-shadow-[0_0_12px_rgba(251,113,133,0.45)]";

  const Icon = symbol === "X" ? X : Circle;

  return (
    <Icon
      className={`${SIZE_CLASSES[size]} ${colorClass} ${className}`}
      strokeWidth={STROKE_WIDTH[size]}
      aria-hidden="true"
    />
  );
}
