import { Star } from 'lucide-react';
import { useState } from 'react';
import { submitFeedback } from '../services/api';

export default function RatingWidget({ goal }) {
  const [selected, setSelected] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleRating = async (rating) => {
    setSelected(rating);
    setError('');

    try {
      await submitFeedback(rating, goal);
      setSubmitted(true);
    } catch {
      setError('Your rating could not be saved right now.');
    }
  };

  if (submitted) {
    return (
      <div className="rounded-2xl bg-green-50 p-5 text-center font-semibold text-green-700">
        Thank you for your feedback!
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-gray-100 p-5 text-center">
      <p className="mb-3 font-semibold text-gray-900">Rate this plan</p>
      <div className="flex justify-center gap-2">
        {[1, 2, 3, 4, 5].map((rating) => (
          <button
            key={rating}
            type="button"
            onClick={() => handleRating(rating)}
            className="rounded-full p-2 text-yellow-500 transition hover:bg-white"
            aria-label={`Rate ${rating} stars`}
          >
            <Star fill={selected >= rating ? 'currentColor' : 'none'} size={28} />
          </button>
        ))}
      </div>
      {error ? <p className="mt-3 text-sm text-red-600">{error}</p> : null}
    </div>
  );
}
