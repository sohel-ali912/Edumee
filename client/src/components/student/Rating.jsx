import { useState } from 'react';

const Rating = ({ initialRating = 0, onRate }) => {
  const [selected, setSelected] = useState(null);
  const rating = selected ?? initialRating;

  const handleRating = (value) => {
    setSelected(value);
    if (onRate) onRate(value);
  };

  return (
    <div className='flex items-center gap-1'>
      {Array.from({ length: 5 }, (_, index) => {
        const starValue = index + 1;
        return (
          <button
            type='button'
            key={starValue}
            className={`text-xl sm:text-2xl cursor-pointer transition-colors ${
              starValue <= rating ? 'text-yellow-500' : 'text-gray-400'
            }`}
            onClick={() => handleRating(starValue)}
            aria-label={`Rate ${starValue} out of 5`}
          >
            &#9733;
          </button>
        );
      })}
    </div>
  );
};

export default Rating;
