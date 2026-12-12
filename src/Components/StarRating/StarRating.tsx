import React, { useState } from 'react';
import './StarRating.css';

interface StarRatingProps {
  noteId: number;
  isOwner: boolean;
  currentRating?: number;
  onRate: (rating: number) => void;
}

const StarRating: React.FC<StarRatingProps> = ({isOwner, currentRating = 0, onRate }) => {
  const [hoveredStar, setHoveredStar] = useState(0);
  const [selectedStar, setSelectedStar] = useState(currentRating);

  const handleRate = (rating: number) => {
    if (isOwner) return;
    setSelectedStar(rating);
    onRate(rating);
  };

  return (
    <div className="star-rating">
      {isOwner ? (
        <p className="rating-disabled">You cannot rate your own note</p>
      ) : (
        <>
          <p className="rate-label">Rate this note:</p>
          <div className="stars">
            {[1, 2, 3, 4, 5].map(star => (
              <span
                key={star}
                className={`star ${star <= (hoveredStar || selectedStar) ? 'active' : ''}`}
                onMouseEnter={() => setHoveredStar(star)}
                onMouseLeave={() => setHoveredStar(0)}
                onClick={() => handleRate(star)}
              >
                ★
              </span>
            ))}
          </div>
          {selectedStar > 0 && (
            <p className="rating-text">You rated this {selectedStar}/5</p>
          )}
        </>
      )}
    </div>
  );
};

export default StarRating;