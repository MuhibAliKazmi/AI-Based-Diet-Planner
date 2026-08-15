export default function MealPlanCard({ meal }) {
  return (
    <article className="rounded-2xl border-l-4 border-primary bg-gray-100 p-6 shadow-md">
      <p className="text-sm font-semibold uppercase tracking-wide text-primary">{meal.meal}</p>
      <h3 className="mt-2 text-xl font-bold text-gray-950">{meal.food}</h3>
      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <Macro label="Calories" value={meal.calories} unit="kcal" />
        <Macro label="Protein" value={meal.protein} unit="g" />
        <Macro label="Carbs" value={meal.carbs} unit="g" />
        <Macro label="Fats" value={meal.fats} unit="g" />
      </div>
    </article>
  );
}

function Macro({ label, value, unit }) {
  return (
    <div className="rounded-lg bg-white p-3">
      <span className="block text-xs font-medium text-gray-500">{label}</span>
      <span className="mt-1 block font-semibold text-gray-900">
        {Number(value).toFixed(value % 1 === 0 ? 0 : 1)} {unit}
      </span>
    </div>
  );
}
