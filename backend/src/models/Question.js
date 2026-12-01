import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    category: { type: String, required: true, trim: true },
    topic: { type: String, required: true, trim: true },
    difficulty: { type: String, default: 'Intermediate', trim: true },
    sample_answer: { type: String, default: '' },
    explanation: { type: String, default: '' },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'questions', versionKey: false }
);

questionSchema.index({ category: 1, topic: 1, difficulty: 1 });

export const Question = mongoose.model('Question', questionSchema);
export default Question;
