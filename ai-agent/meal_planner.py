from pathlib import Path

import pandas as pd

from agent import calculate_utility


MEAL_TARGETS = [
    ("Breakfast", 0.25),
    ("Lunch", 0.35),
    ("Snack", 0.15),
    ("Dinner", 0.25),
]


def _normalize(value):
    return str(value or "").strip().lower()


def _apply_restrictions(df, restrictions):
    normalized = {_normalize(item) for item in restrictions or []}
    filtered = df.copy()

    if "vegetarian" in normalized or "vegan" in normalized:
        filtered = filtered[filtered["category"].str.lower() != "non-veg"]
    if "vegan" in normalized or "no dairy" in normalized:
        filtered = filtered[filtered["category"].str.lower() != "dairy"]
    if "no gluten" in normalized:
        filtered = filtered[filtered["category"].str.lower() != "gluten"]

    return filtered


def _pick_food_for_target(candidates, target_calories, used_names):
    available = candidates[~candidates["name"].isin(used_names)]
    if available.empty:
        available = candidates

    scored = available.copy()
    scored["fit_score"] = scored["utility"] - (abs(scored["calories"] - target_calories) * 0.03)
    return scored.sort_values(["fit_score", "utility"], ascending=False).iloc[0]


def generate_meal_plan(goal, calorie_target, restrictions=None, disliked_foods=None):
    data_path = Path(__file__).parent / "data" / "food_data.csv"
    foods = pd.read_csv(data_path)

    disliked = {_normalize(food) for food in disliked_foods or [] if _normalize(food)}
    if disliked:
        foods = foods[~foods["name"].str.lower().isin(disliked)]

    foods = _apply_restrictions(foods, restrictions)

    if foods.empty:
        raise ValueError("No foods are available after applying your filters.")

    foods = foods.copy()
    foods["utility"] = foods.apply(lambda row: calculate_utility(row, goal, calorie_target), axis=1)
    foods = foods.sort_values("utility", ascending=False)

    selected = []
    used_names = set()
    for meal_name, ratio in MEAL_TARGETS:
        target = calorie_target * ratio
        food = _pick_food_for_target(foods, target, used_names)
        used_names.add(food["name"])
        portion_scale = target / max(float(food["calories"]), 0.001)
        selected.append(
            {
                "meal": meal_name,
                "food": food["name"],
                "calories": round(float(food["calories"]) * portion_scale, 2),
                "protein": round(float(food["protein"]) * portion_scale, 2),
                "carbs": round(float(food["carbs"]) * portion_scale, 2),
                "fats": round(float(food["fats"]) * portion_scale, 2),
                "utility": float(food["utility"]),
            }
        )

    totals = _calculate_totals(selected)

    plan_score = round(sum(meal["utility"] for meal in selected) / len(selected), 2)
    return {"meals": selected, "totals": totals, "plan_score": plan_score}


def _calculate_totals(meals):
    return {
        "calories": round(sum(meal["calories"] for meal in meals), 2),
        "protein": round(sum(meal["protein"] for meal in meals), 2),
        "carbs": round(sum(meal["carbs"] for meal in meals), 2),
        "fats": round(sum(meal["fats"] for meal in meals), 2),
    }
