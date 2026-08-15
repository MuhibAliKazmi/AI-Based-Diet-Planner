import { BadGatewayException, Injectable } from '@nestjs/common';
import axios, { AxiosError } from 'axios';
import { GeneratePlanDto } from './dto/generate-plan.dto';

@Injectable()
export class DietService {
  async generatePlan(dto: GeneratePlanDto) {
    try {
      const response = await axios.post('http://localhost:5001/generate-plan', {
        goal: dto.goal,
        calorie_target: dto.calorieTarget,
        restrictions: dto.restrictions ?? [],
        disliked_foods: dto.dislikedFoods ?? [],
      });

      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError<{ error?: string; message?: string }>;
      const message =
        axiosError.response?.data?.error ||
        axiosError.response?.data?.message ||
        'The AI meal planner is unavailable.';
      throw new BadGatewayException(message);
    }
  }
}
