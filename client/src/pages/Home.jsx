import { Brain, Salad, Target } from 'lucide-react';
import GoalForm from '../components/GoalForm';

export default function Home() {
  return (
    <main>
      <section className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[1fr_460px] lg:items-center lg:py-16">
        <div>
          <p className="text-sm font-bold uppercase tracking-wide text-primary">Nutrition-focused AI</p>
          <h1 className="mt-3 max-w-3xl text-4xl font-bold tracking-tight text-gray-950 sm:text-5xl">
            AI-Based Diet Planner
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-gray-600">
            Build a daily plan around your goal, calorie target, food preferences, and dietary needs.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            <Feature icon={<Target size={22} />} label="Personalized plans" />
            <Feature icon={<Brain size={22} />} label="AI-powered" />
            <Feature icon={<Salad size={22} />} label="Nutrition-focused" />
          </div>

          <a
            href="#goal-form"
            className="mt-8 inline-flex rounded-lg bg-primary px-6 py-3 font-semibold text-white transition hover:bg-green-700"
          >
            Get Started
          </a>
        </div>

        <div id="goal-form">
          <GoalForm />
        </div>
      </section>
    </main>
  );
}

function Feature({ icon, label }) {
  return (
    <div className="flex items-center gap-3 rounded-xl bg-gray-100 p-4 text-sm font-semibold text-gray-800">
      <span className="text-primary">{icon}</span>
      {label}
    </div>
  );
}
