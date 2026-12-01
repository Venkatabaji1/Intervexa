import mongoose from 'mongoose';

const resumeAnalysisSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    filename: { type: String, required: true },
    target_role: { type: String, default: 'Full-Stack Developer' },
    job_description: { type: String, default: '' },
    extracted_skills: { type: mongoose.Schema.Types.Mixed, default: {} },
    analysis: { type: mongoose.Schema.Types.Mixed, default: {} },
    raw_text_preview: { type: String, default: '' },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'resume_analyses', versionKey: false }
);

resumeAnalysisSchema.index({ user_id: 1, created_at: -1 });

export const ResumeAnalysis = mongoose.model('ResumeAnalysis', resumeAnalysisSchema);
export default ResumeAnalysis;
