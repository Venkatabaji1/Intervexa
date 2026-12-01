import mongoose from 'mongoose';
import { isDBConnected } from '../config/db.js';
import Question from '../models/Question.js';
import Bookmark from '../models/Bookmark.js';
import Answer from '../models/Answer.js';
import KnowledgeChunk from '../models/KnowledgeChunk.js';
import { generateEmbedding } from '../services/ragService.js';
import { serializeDoc, serializeDocs } from '../utils/serialize.js';

const DEFAULT_TECHNICAL_TOPICS = [
  'Python', 'Java', 'JavaScript', 'React.js', 'Flask', 'FastAPI',
  'SQL', 'MongoDB', 'DBMS', 'Operating Systems', 'Computer Networks',
  'Data Structures and Algorithms',
];

const DEFAULT_HR_TOPICS = [
  'Self-introduction', 'Strengths and weaknesses', 'Career goals',
  'Teamwork', 'Leadership', 'Problem-solving', 'Conflict management',
  'Why should we hire you?', 'Why do you want to join our company?',
];

export async function getQuestions(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  const {
    category,
    topic,
    difficulty,
    search,
    bookmarked_only: bookmarkedOnlyRaw = 'false',
    page = '1',
    limit = '50',
  } = req.query;

  const bookmarkedOnly = ['true', '1', 'yes'].includes(String(bookmarkedOnlyRaw).toLowerCase());
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));

  const query = {};
  if (category && category.toLowerCase() !== 'all') query.category = category;
  if (topic && topic.toLowerCase() !== 'all') query.topic = topic;
  if (difficulty && difficulty.toLowerCase() !== 'all') query.difficulty = difficulty;
  if (search && search.trim()) {
    const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    query.$or = [{ question: regex }, { topic: regex }, { explanation: regex }];
  }

  try {
    const userId = req.currentUser?.id;
    const bookmarkedIds = new Set();
    const completedSet = new Set();

    if (userId) {
      const [bookmarks, answers] = await Promise.all([
        Bookmark.find({ user_id: userId }, { question_id: 1 }).lean(),
        Answer.find({ user_id: userId }, { question_id: 1, question: 1 }).lean(),
      ]);
      bookmarks.forEach((b) => bookmarkedIds.add(String(b.question_id)));
      answers.forEach((a) => {
        if (a.question_id) completedSet.add(String(a.question_id));
        if (a.question) completedSet.add(a.question);
      });
    }

    if (bookmarkedOnly) {
      if (!userId) {
        return res.status(401).json({ status: 'error', message: 'Authentication required to filter bookmarks.' });
      }
      query._id = { $in: Array.from(bookmarkedIds).map((id) => new mongoose.Types.ObjectId(id)) };
    }

    const total = await Question.countDocuments(query);
    const rawQuestions = await Question.find(query)
      .sort({ created_at: -1 })
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .lean();

    const questions = serializeDocs(rawQuestions).map((q) => ({
      ...q,
      is_bookmarked: bookmarkedIds.has(q.id),
      is_completed: completedSet.has(q.id) || completedSet.has(q.question),
    }));

    return res.status(200).json({
      status: 'success',
      data: {
        questions,
        total,
        page: pageNum,
        limit: limitNum,
      },
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}

export async function getQuestionById(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ status: 'error', message: 'Invalid question ID.' });
  }

  try {
    const q = await Question.findById(id).lean();
    if (!q) {
      return res.status(404).json({ status: 'error', message: 'Question not found.' });
    }

    const serialized = serializeDoc(q);
    if (req.currentUser?.id) {
      const [bm, ans] = await Promise.all([
        Bookmark.findOne({ user_id: req.currentUser.id, question_id: id }).lean(),
        Answer.findOne({ user_id: req.currentUser.id, question_id: id }).lean(),
      ]);
      serialized.is_bookmarked = Boolean(bm);
      serialized.is_completed = Boolean(ans);
    }

    return res.status(200).json({ status: 'success', data: { question: serialized } });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}

export async function createQuestion(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  const {
    question = '',
    category = '',
    topic = '',
    difficulty = 'Intermediate',
    sample_answer = '',
    explanation = '',
  } = req.body || {};

  if (!question.trim() || !category.trim() || !topic.trim()) {
    return res.status(400).json({
      status: 'error',
      message: 'Question, category, and topic are required.',
    });
  }

  try {
    const created = await Question.create({
      question: question.trim(),
      category: category.trim(),
      topic: topic.trim(),
      difficulty: difficulty.trim() || 'Intermediate',
      sample_answer: sample_answer.trim(),
      explanation: explanation.trim(),
    });

    // Index into RAG knowledge_chunks asynchronously/immediately
    const ragText = `Question (${created.category} - ${created.topic} - ${created.difficulty}): ${created.question}\nSample Answer: ${created.sample_answer}\nExplanation: ${created.explanation}`;
    const { embedding, model } = await generateEmbedding(ragText);
    await KnowledgeChunk.updateOne(
      { source_id: `question:${created._id}` },
      {
        $set: {
          source_id: `question:${created._id}`,
          source_type: 'question_bank',
          user_id: null,
          title: `${created.topic} Practice Question`,
          topic: created.topic,
          category: created.category,
          content: ragText,
          embedding,
          embedding_model: model,
        },
      },
      { upsert: true }
    );

    return res.status(201).json({
      status: 'success',
      message: 'Question added successfully.',
      data: { question: serializeDoc(created) },
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}

export async function getCategories(_req, res) {
  try {
    let categories = ['Technical', 'HR'];
    if (isDBConnected()) {
      const dbCats = await Question.distinct('category');
      if (dbCats.length > 0) categories = dbCats;
    }
    return res.status(200).json({ status: 'success', data: categories });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}

export async function getTopics(req, res) {
  const { category } = req.query;
  try {
    let topics = [];
    if (category?.toLowerCase() === 'technical') {
      topics = [...DEFAULT_TECHNICAL_TOPICS];
    } else if (category?.toLowerCase() === 'hr') {
      topics = [...DEFAULT_HR_TOPICS];
    } else {
      topics = [...DEFAULT_TECHNICAL_TOPICS, ...DEFAULT_HR_TOPICS];
    }

    if (isDBConnected()) {
      const filter = category && category.toLowerCase() !== 'all' ? { category } : {};
      const dbTopics = await Question.distinct('topic', filter);
      topics = Array.from(new Set([...topics, ...dbTopics]));
    }

    return res.status(200).json({ status: 'success', data: topics });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}

export async function markQuestionCompleted(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ status: 'error', message: 'Invalid question ID.' });
  }

  try {
    const q = await Question.findById(id).lean();
    if (!q) {
      return res.status(404).json({ status: 'error', message: 'Question not found.' });
    }

    const submittedAnswer = (req.body?.submitted_answer || 'Marked completed during self-practice').trim();

    await Answer.create({
      user_id: req.currentUser.id,
      question_id: q._id,
      question: q.question,
      topic: q.topic || 'General',
      category: q.category || 'Technical',
      submitted_answer: submittedAnswer,
      score: 8.0,
      feedback: { note: 'Completed in topic-wise practice module.' },
    });

    return res.status(201).json({
      status: 'success',
      message: 'Question marked as completed.',
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}
