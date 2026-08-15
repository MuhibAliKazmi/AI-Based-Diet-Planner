import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { generatePlan } from '../services/api';

const restrictions = ['Vegetarian', 'Vegan', 'No Dairy', 'No Gluten'];

export default function GoalForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    goal: 'weight_loss',
    calorieTarget: 2000,
    restrictions: [],
    dislikedFoods: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const updateRestriction = (restriction) => {
    setFormData((current) => {
      const selected = current.restrictions.includes(restriction);
      return {
        ...current,
        restrictions: selected
          ? current.restrictions.filter((item) => item !== restriction)
          : [...current.restrictions, restriction],
      };
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const payload = {
        goal: formData.goal,
        calorieTarget: Number(formData.calorieTarget),
        restrictions: formData.restrictions,
        dislikedFoods: formData.dislikedFoods
          .split(',')
          .map((food) => food.trim())
          .filter(Boolean),
      };
      const plan = await generatePlan(payload);
      navigate('/plan', { state: { plan, request: payload } });
    } catch (apiError) {
      setError(
        apiError.response?.data?.message ||
          'We could not generate your meal plan. Please check that all services are running.',
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mx-auto max-w-lg rounded-2xl bg-gray-100 p-6 shadow-md">
      {error ? (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      ) : null}

      <div className="space-y-5">
        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-gray-700">Goal</span>
          <select
            value={formData.goal}
            onChange={(event) => setFormData({ ...formData, goal: event.target.value })}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-primary focus:outline-none focus:ring-2 focus:ring-green-100"
          >
            <option value="weight_loss">Weight Loss</option>
            <option value="muscle_gain">Muscle Gain</option>
            <option value="maintenance">Maintenance</option>
          </select>
        </label>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-gray-700">Daily Calorie Target</span>
          <input
            type="number"
            min="1000"
            max="5000"
            value={formData.calorieTarget}
            onChange={(event) => setFormData({ ...formData, calorieTarget: event.target.value })}
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-primary focus:outline-none focus:ring-2 focus:ring-green-100"
          />
        </label>

        <fieldset>
          <legend className="mb-3 text-sm font-semibold text-gray-700">Dietary Restrictions</legend>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {restrictions.map((restriction) => (
              <label key={restriction} className="flex items-center gap-3 rounded-lg bg-white px-3 py-2">
                <input
                  type="checkbox"
                  checked={formData.restrictions.includes(restriction)}
                  onChange={() => updateRestriction(restriction)}
                  className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary"
                />
                <span className="text-sm text-gray-700">{restriction}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <label className="block">
          <span className="mb-2 block text-sm font-semibold text-gray-700">Disliked Foods</span>
          <input
            type="text"
            value={formData.dislikedFoods}
            onChange={(event) => setFormData({ ...formData, dislikedFoods: event.target.value })}
            placeholder="Apple, Tuna, Milk"
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 focus:border-primary focus:outline-none focus:ring-2 focus:ring-green-100"
          />
        </label>
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-5 py-3 font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {loading ? <Loader2 className="animate-spin" size={18} aria-hidden="true" /> : null}
        {loading ? 'Generating...' : 'Generate My Meal Plan'}
      </button>
    </form>
  );
}
