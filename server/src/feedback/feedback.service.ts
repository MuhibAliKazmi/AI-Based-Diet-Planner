import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateFeedbackDto } from './dto/create-feedback.dto';
import { Feedback, FeedbackDocument } from './feedback.schema';

@Injectable()
export class FeedbackService {
  constructor(
    @InjectModel(Feedback.name) private readonly feedbackModel: Model<FeedbackDocument>,
  ) {}

  create(dto: CreateFeedbackDto) {
    return this.feedbackModel.create({
      rating: dto.rating,
      goal: dto.goal,
      timestamp: new Date(),
    });
  }

  async average() {
    const result = await this.feedbackModel.aggregate([
      {
        $group: {
          _id: null,
          averageRating: { $avg: '$rating' },
          count: { $sum: 1 },
        },
      },
    ]);

    if (!result.length) {
      return { averageRating: 0, count: 0 };
    }

    return {
      averageRating: Number(result[0].averageRating.toFixed(2)),
      count: result[0].count,
    };
  }
}
