import mongoose from 'mongoose';

const interviewSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    job_role: { type: String, required: true, trim: true },
    experience_level: { type: String, default: 'Mid-Level', trim: true },
    interview_type: { type: String, default: 'Technical', trim: true },
    difficulty: { type: String, default: 'Intermediate', trim: true },
    questions: { type: Array, default: [] },
    overall_score: { type: Number, default: 0 },
    status: { type: String, enum: ['in_progress', 'completed'], default: 'in_progress' },
    report: { type: mongoose.Schema.Types.Mixed, default: null },
    created_at: { type: Date, default: Date.now },
    completed_at: { type: Date, default: null },
  },
  { collection: 'interviews', versionKey: false }
);

interviewSchema.index({ user_id: 1, created_at: -1 });

export const Interview = mongoose.model('Interview', interviewSchema);
export default Interview;
