import { useState } from 'react';
import { Star } from 'lucide-react';
import './StarRating.css';

/**
 * Reusable star rating component for display and interactive form input.
 */
export default function StarRating({
  value = 0,
  size = 15,
  interactive = false,
  onChange,
  label = 'Rating',
}) {
  const [hovered, setHovered] = useState(0);
  const displayValue = interactive && hovered > 0 ? hovered : value;

  if (interactive) {
    return (
      <div
        className="star-rating star-rating--interactive"
        role="radiogroup"
        aria-label={label}
        onMouseLeave={() => setHovered(0)}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = star <= displayValue;
          return (
            <button
              key={star}
              type="button"
              role="radio"
              aria-checked={value === star}
              aria-label={`${star} out of 5 stars`}
              className={`star-rating__btn ${filled ? 'is-filled' : ''}`}
              onMouseEnter={() => setHovered(star)}
              onClick={() => onChange && onChange(star)}
            >
              <Star
                size={size}
                strokeWidth={1.6}
                fill={filled ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <span
      className="star-rating"
      aria-label={`${value.toFixed ? value.toFixed(1) : value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        return (
          <Star
            key={star}
            size={size}
            strokeWidth={1.6}
            className={filled ? 'star-rating__star is-filled' : 'star-rating__star'}
            fill={filled ? 'currentColor' : 'none'}
            aria-hidden="true"
          />
        );
      })}
    </span>
  );
}
