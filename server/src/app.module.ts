import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DietModule } from './diet/diet.module';
import { FeedbackModule } from './feedback/feedback.module';
import { FoodModule } from './food/food.module';

@Module({
  imports: [
    MongooseModule.forRoot('mongodb://localhost:27017/diet-planner'),
    DietModule,
    FoodModule,
    FeedbackModule,
  ],
})
export class AppModule {}
