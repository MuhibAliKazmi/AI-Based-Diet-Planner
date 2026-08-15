import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type FeedbackDocument = HydratedDocument<Feedback>;

@Schema()
export class Feedback {
  @Prop({ required: true, min: 1, max: 5 })
  rating: number;

  @Prop({ required: true })
  goal: string;

  @Prop({ default: Date.now })
  timestamp: Date;
}

export const FeedbackSchema = SchemaFactory.createForClass(Feedback);
