import mongoose from 'mongoose';

const bookmarkSchema = new mongoose.Schema(
  {
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    question_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'bookmarks', versionKey: false }
);

bookmarkSchema.index({ user_id: 1, question_id: 1 }, { unique: true });

export const Bookmark = mongoose.model('Bookmark', bookmarkSchema);
export default Bookmark;
