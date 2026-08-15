import { ArrowLeft } from 'lucide-react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import MealPlanCard from '../components/MealPlanCard';
import MealPlanTable from '../components/MealPlanTable';
import RatingWidget from '../components/RatingWidget';

const goalLabels = {
  weight_loss: 'Weight Loss',
  muscle_gain: 'Muscle Gain',
  maintenance: 'Maintenance',
};

export default function PlanPage() {
  const location = useLocation();
  const plan = location.state?.plan;
  const request = location.state?.request;

  if (!plan || !request) {
    return <Navigate to="/" replace />;
  }

  const deviation = Number(plan.totals.calories - request.calorieTarget);
  const macroBalance = calculateMacroBalance(plan.totals);

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-950">Your Personalized Meal Plan</h1>
          <p className="mt-2 text-gray-600">
            {goalLabels[request.goal]} plan for {request.calorieTarget} calories per day
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 font-semibold text-gray-700 transition hover:bg-gray-100"
        >
          <ArrowLeft size={18} aria-hidden="true" />
          Generate New Plan
        </Link>
      </div>

      <section className="mt-8">
        <MealPlanTable meals={plan.meals} totals={plan.totals} calorieTarget={request.calorieTarget} />
      </section>

      <section className="mt-8 rounded-2xl bg-gray-100 p-6">
        <h2 className="text-xl font-bold text-gray-950">Plan Quality</h2>
        <div className="mt-5 grid gap-4 md:grid-cols-3">
          <QualityMetric label="Nutritional Deviation" value={`${deviation >= 0 ? '+' : ''}${deviation.toFixed(0)} kcal`} />
          <QualityMetric
            label="Macro Balance"
            value={`${macroBalance.protein}% protein / ${macroBalance.carbs}% carbs / ${macroBalance.fats}% fats`}
          />
          <QualityMetric label="Plan Score" value={Number(plan.plan_score).toFixed(2)} />
        </div>
      </section>

      <section className="mt-8 grid gap-5 md:grid-cols-2">
        {plan.meals.map((meal) => (
          <MealPlanCard key={meal.meal} meal={meal} />
        ))}
      </section>

      <section className="mt-8">
        <RatingWidget goal={request.goal} />
      </section>
    </main>
  );
}

function QualityMetric({ label, value }) {
  return (
    <div className="rounded-xl bg-white p-4">
      <span className="text-sm font-medium text-gray-500">{label}</span>
      <strong className="mt-2 block text-lg text-gray-950">{value}</strong>
    </div>
  );
}

function calculateMacroBalance(totals) {
  const proteinCalories = totals.protein * 4;
  const carbCalories = totals.carbs * 4;
  const fatCalories = totals.fats * 9;
  const macroCalories = proteinCalories + carbCalories + fatCalories || 1;

  return {
    protein: Math.round((proteinCalories / macroCalories) * 100),
    carbs: Math.round((carbCalories / macroCalories) * 100),
    fats: Math.round((fatCalories / macroCalories) * 100),
  };
}
