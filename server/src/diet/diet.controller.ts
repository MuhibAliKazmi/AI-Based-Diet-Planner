import { Body, Controller, Post } from '@nestjs/common';
import { DietService } from './diet.service';
import { GeneratePlanDto } from './dto/generate-plan.dto';

@Controller('api/diet')
export class DietController {
  constructor(private readonly dietService: DietService) {}

  @Post('generate')
  generate(@Body() dto: GeneratePlanDto) {
    return this.dietService.generatePlan(dto);
  }
}
