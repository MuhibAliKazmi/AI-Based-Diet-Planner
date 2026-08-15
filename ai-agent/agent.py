def calculate_utility(food, goal, calorie_target):
    calories = float(food.get("calories", 0) or 0)
    protein = float(food.get("protein", 0) or 0)
    fats = float(food.get("fats", 0) or 0)

    safe_calories = calories + 0.001
    score = 0

    if goal == "weight_loss":
        score += (1 / safe_calories) * 100
        score += protein * 1.5
        score -= fats * 0.5
    elif goal == "muscle_gain":
        score += protein * 2.0
        score += calories * 0.01
    elif goal == "maintenance":
        score += protein * 1.0
        score += (1 / abs(calories - (calorie_target / 3) + 0.001)) * 10

    return round(score, 2)
