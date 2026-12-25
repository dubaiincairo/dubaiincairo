import { cn } from "@/lib/utils";

interface CarouselDotsProps {
  count: number;
  current: number;
  onSelect: (index: number) => void;
  /** What one slide is, e.g. "case study". */
  itemName: string;
}

/** Small dots with a full-size (24px) tap area and a name for screen readers. */
const CarouselDots = ({ count, current, onSelect, itemName }: CarouselDotsProps) => (
  <div className="flex items-center justify-center">
    {Array.from({ length: count }, (_, i) => (
      <button
        key={i}
        type="button"
        aria-label={`Go to ${itemName} ${i + 1}`}
        aria-current={i === current ? "true" : undefined}
        onClick={() => onSelect(i)}
        className="group flex h-6 min-w-6 items-center justify-center px-1"
      >
        <span
          className={cn(
            "h-2 rounded-full transition-all duration-300",
            i === current ? "w-5 bg-primary" : "w-2 bg-muted-foreground/50 group-hover:bg-muted-foreground",
          )}
        />
      </button>
    ))}
  </div>
);

export { CarouselDots };
