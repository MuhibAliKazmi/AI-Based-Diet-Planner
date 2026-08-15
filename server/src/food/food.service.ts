import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Food, FoodDocument } from './food.schema';

@Injectable()
export class FoodService {
  constructor(@InjectModel(Food.name) private readonly foodModel: Model<FoodDocument>) {}

  findAll() {
    return this.foodModel.find().sort({ name: 1 }).exec();
  }
}
