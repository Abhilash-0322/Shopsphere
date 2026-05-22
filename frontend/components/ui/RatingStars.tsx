'use client';
import React from 'react';
import { Star } from 'lucide-react';

interface RatingStarsProps {
  rating: number;
  maxRating?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showCount?: boolean;
  count?: number;
  interactive?: boolean;
  onChange?: (rating: number) => void;
}

const sizeMap = {
  xs: 'h-2.5 w-2.5',
  sm: 'h-3.5 w-3.5',
  md: 'h-4 w-4',
  lg: 'h-5 w-5',
};

export default function RatingStars({
  rating,
  maxRating = 5,
  size = 'sm',
  showCount = false,
  count,
  interactive = false,
  onChange,
}: RatingStarsProps) {
  const [hoverRating, setHoverRating] = React.useState(0);
  const displayRating = interactive ? hoverRating || rating : rating;

  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: maxRating }).map((_, i) => {
          const filled = i + 1 <= displayRating;
          const halfFilled = !filled && i + 0.5 < displayRating;

          return (
            <button
              key={i}
              type={interactive ? 'button' : undefined}
              onClick={interactive && onChange ? () => onChange(i + 1) : undefined}
              onMouseEnter={interactive ? () => setHoverRating(i + 1) : undefined}
              onMouseLeave={interactive ? () => setHoverRating(0) : undefined}
              className={interactive ? 'cursor-pointer transition-transform hover:scale-110' : 'cursor-default'}
              style={{ background: 'none', border: 'none', padding: 0 }}
            >
              <Star
                className={`${sizeMap[size]} transition-colors ${
                  filled
                    ? 'text-amber-400 fill-amber-400'
                    : halfFilled
                    ? 'text-amber-400 fill-amber-400/50'
                    : 'text-slate-700 fill-slate-700'
                }`}
              />
            </button>
          );
        })}
      </div>
      {showCount && count !== undefined && (
        <span className="text-xs text-slate-500 ml-1">({count.toLocaleString()})</span>
      )}
    </div>
  );
}
