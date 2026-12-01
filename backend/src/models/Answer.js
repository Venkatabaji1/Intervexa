import mongoose from 'mongoose';

const answerSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    interview_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Interview', default: null },
    question_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', default: null },
    question: { type: String, required: true },
    topic: { type: String, default: 'General' },
    category: { type: String, default: 'Technical' },
    submitted_answer: { type: String, required: true },
    score: { type: Number, default: 0 },
    feedback: { type: mongoose.Schema.Types.Mixed, default: {} },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'answers', versionKey: false }
);

answerSchema.index({ interview_id: 1, user_id: 1 });

export const Answer = mongoose.model('Answer', answerSchema);
export default Answer;
