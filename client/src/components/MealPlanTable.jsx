export default function MealPlanTable({ meals, totals, calorieTarget }) {
  const lower = calorieTarget * 0.9;
  const upper = calorieTarget * 1.1;
  const isWithinTarget = totals.calories >= lower && totals.calories <= upper;

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 shadow-sm">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 bg-white text-sm">
          <thead className="bg-gray-100 text-left text-xs font-bold uppercase text-gray-600">
            <tr>
              <th className="px-4 py-3">Meal</th>
              <th className="px-4 py-3">Food</th>
              <th className="px-4 py-3">Calories</th>
              <th className="px-4 py-3">Protein</th>
              <th className="px-4 py-3">Carbs</th>
              <th className="px-4 py-3">Fats</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {meals.map((meal) => (
              <tr key={meal.meal}>
                <td className="px-4 py-3 font-semibold text-gray-900">{meal.meal}</td>
                <td className="px-4 py-3 text-gray-700">{meal.food}</td>
                <td className="px-4 py-3">{format(meal.calories)}</td>
                <td className="px-4 py-3">{format(meal.protein)}g</td>
                <td className="px-4 py-3">{format(meal.carbs)}g</td>
                <td className="px-4 py-3">{format(meal.fats)}g</td>
              </tr>
            ))}
            <tr className="bg-gray-50 font-bold">
              <td className="px-4 py-3">Total</td>
              <td className="px-4 py-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs ${
                    isWithinTarget ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                  }`}
                >
                  {isWithinTarget ? 'Within target' : 'Slightly off'}
                </span>
              </td>
              <td className="px-4 py-3">{format(totals.calories)}</td>
              <td className="px-4 py-3">{format(totals.protein)}g</td>
              <td className="px-4 py-3">{format(totals.carbs)}g</td>
              <td className="px-4 py-3">{format(totals.fats)}g</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function format(value) {
  return Number(value).toFixed(value % 1 === 0 ? 0 : 1);
}
