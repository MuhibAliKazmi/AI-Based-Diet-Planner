import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3000",
});

export function generatePlan(formData) {
  return api.post("/api/diet/generate", formData).then((res) => res.data);
}

export function submitFeedback(rating, goal) {
  return api.post("/api/feedback", { rating, goal }).then((res) => res.data);
}
