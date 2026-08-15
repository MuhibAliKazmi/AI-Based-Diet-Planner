from flask import Flask, jsonify, request
from flask_cors import CORS

from meal_planner import generate_meal_plan


app = Flask(__name__)
CORS(app)


@app.post("/generate-plan")
def generate_plan():
    try:
        payload = request.get_json(force=True) or {}
        goal = payload.get("goal")
        calorie_target = payload.get("calorie_target")
        restrictions = payload.get("restrictions", [])
        disliked_foods = payload.get("disliked_foods", [])

        if goal not in {"weight_loss", "muscle_gain", "maintenance"}:
            return jsonify({"error": "Goal must be weight_loss, muscle_gain, or maintenance."}), 400

        try:
            calorie_target = float(calorie_target)
        except (TypeError, ValueError):
            return jsonify({"error": "calorie_target must be a number."}), 400

        if calorie_target < 1000 or calorie_target > 5000:
            return jsonify({"error": "calorie_target must be between 1000 and 5000."}), 400

        plan = generate_meal_plan(goal, calorie_target, restrictions, disliked_foods)
        return jsonify(plan)
    except Exception as exc:
        return jsonify({"error": str(exc)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5001, debug=True)
