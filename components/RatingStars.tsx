import { Star } from "lucide-react";
import { useState, type MouseEvent } from "react";

const STARS = [1, 2, 3, 4, 5];

// Left half of the star -> index - 0.5, right half -> index
function getValueFromEvent(e: MouseEvent<HTMLDivElement>, index: number) {
  const rect = e.currentTarget.getBoundingClientRect();
  const isLeftHalf = e.clientX - rect.left <= rect.width / 2;
  return isLeftHalf ? index - 0.5 : index;
}

type StarProps = {
  index: number; // 1-5
  value: number; // the value currently being displayed (hover or saved)
  onHover: (value: number) => void;
  onSelect: (value: number) => void;
};

function RatingStar({ index, value, onHover, onSelect }: StarProps) {
  // How much of THIS star is filled: 0, 0.5, or 1 (or anything between)
  const fill = Math.min(1, Math.max(0, value - (index - 1)));

  return (
    <div
      className="relative size-6 cursor-pointer"
      onMouseMove={(e) => onHover(getValueFromEvent(e, index))}
      onClick={(e) => onSelect(getValueFromEvent(e, index))}
    >
      {/* Bottom layer: always-visible empty outline */}
      <Star className="pointer-events-none absolute inset-0 size-6 text-muted-foreground" />

      {/* Top layer: filled star inside a clipping window whose width changes */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 overflow-hidden"
        style={{ width: `${fill * 100}%` }}
      >
        {/* Fixed size + shrink-0 so it gets clipped instead of squished */}
        <Star className="size-6 max-w-none shrink-0 fill-yellow-500 text-yellow-500" />
      </div>
    </div>
  );
}

export default function RatingStars() {
  const [hoverVal, setHoverVal] = useState<number | null>(null);
  const [rating, setRating] = useState<number>(0);

  // Hover previews; leaving the row falls back to the saved rating
  const displayVal = hoverVal ?? rating;

  return (
    <div className="flex" onMouseLeave={() => setHoverVal(null)}>
      {STARS.map((index) => (
        <RatingStar
          key={index}
          index={index}
          value={displayVal}
          onHover={setHoverVal}
          onSelect={setRating}
        />
      ))}
    </div>
  );
}