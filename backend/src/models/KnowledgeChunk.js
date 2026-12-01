import mongoose from 'mongoose';

const knowledgeChunkSchema = new mongoose.Schema(
  {
    source_id: { type: String, required: true, index: true },
    source_type: {
      type: String,
      enum: ['knowledge_base', 'question_bank', 'resume'],
      required: true,
      index: true,
    },
    user_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    title: { type: String, required: true },
    topic: { type: String, default: 'General', index: true },
    category: { type: String, default: 'Technical' },
    content: { type: String, required: true },
    embedding: { type: [Number], default: [] },
    embedding_model: { type: String, default: 'tfidf-fallback' },
    created_at: { type: Date, default: Date.now },
  },
  { collection: 'knowledge_chunks', versionKey: false }
);

knowledgeChunkSchema.index({ source_type: 1, topic: 1 });

export const KnowledgeChunk = mongoose.model('KnowledgeChunk', knowledgeChunkSchema);
export default KnowledgeChunk;
