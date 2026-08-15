import { IsArray, IsIn, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class GeneratePlanDto {
  @IsIn(['weight_loss', 'muscle_gain', 'maintenance'], {
    message: 'goal must be weight_loss, muscle_gain, or maintenance',
  })
  goal: string;

  @IsNumber()
  @Min(1000, { message: 'calorieTarget must be at least 1000' })
  @Max(5000, { message: 'calorieTarget must be no more than 5000' })
  calorieTarget: number;

  @IsArray()
  @IsOptional()
  restrictions?: string[];

  @IsArray()
  @IsOptional()
  dislikedFoods?: string[];
}
