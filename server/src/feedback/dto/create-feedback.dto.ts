import { IsIn, IsNumber, Max, Min } from 'class-validator';

export class CreateFeedbackDto {
  @IsNumber()
  @Min(1)
  @Max(5)
  rating: number;

  @IsIn(['weight_loss', 'muscle_gain', 'maintenance'])
  goal: string;
}
