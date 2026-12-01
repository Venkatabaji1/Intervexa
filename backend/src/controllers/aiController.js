import mongoose from 'mongoose';
import { isDBConnected } from '../config/db.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import Answer from '../models/Answer.js';
import * as aiService from '../services/aiService.js';
import { indexKnowledgeBase, retrieveRelevantContext, getRagStatus } from '../services/ragService.js';

export async function generateQuestions(req, res) {
  const {
    job_role = 'Python Developer',
    experience_level = 'Mid-Level',
    interview_type = 'Technical',
    num_questions = 5,
    difficulty = 'Intermediate',
  } = req.body || {};

  try {
    const questions = await aiService.generateInterviewQuestions({
      jobRole: job_role,
      experienceLevel: experience_level,
      interviewType: interview_type,
      numQuestions: parseInt(num_questions, 10) || 5,
      difficulty,
      userId: req.currentUser?.id,
    });
    return res.status(200).json({ status: 'success', data: { questions } });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}

export async function evaluateAnswer(req, res) {
  const { question = '', submitted_answer = '', job_role = 'Developer', experience_level = 'Mid-Level' } = req.body || {};
  if (!question.trim() || !submitted_answer.trim()) {
    return res.status(400).json({
      status: 'error',
      message: "Both 'question' and 'submitted_answer' are required.",
    });
  }

  try {
    const evaluation = await aiService.evaluateInterviewAnswer({
      question,
      submittedAnswer: submitted_answer,
      jobRole: job_role,
      experienceLevel: experience_level,
      userId: req.currentUser?.id,
    });
    return res.status(200).json({ status: 'success', data: evaluation });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}

export async function chat(req, res) {
  const userMessage = String(req.body?.message || '').trim();
  const history = Array.isArray(req.body?.history) ? req.body.history : [];

  if (!userMessage) {
    return res.status(400).json({ status: 'error', message: 'Message text cannot be empty.' });
  }

  const candidateContext = {
    user_id: req.currentUser.id,
    name: req.currentUser.name || 'Candidate',
    target_role: 'Software Engineer',
    weak_areas: [],
    avg_score: null,
  };

  if (isDBConnected()) {
    try {
      const oid = new mongoose.Types.ObjectId(req.currentUser.id);
      const [latestResume, topicStats, avgRes] = await Promise.all([
        ResumeAnalysis.findOne({ user_id: oid }).sort({ created_at: -1 }).lean(),
        Answer.aggregate([
          { $match: { user_id: oid, topic: { $exists: true, $ne: '' } } },
          { $group: { _id: '$topic', avg_score: { $avg: '$score' } } },
          { $sort: { avg_score: 1 } },
        ]),
        Answer.aggregate([
          { $match: { user_id: oid } },
          { $group: { _id: null, avg: { $avg: '$score' } } },
        ]),
      ]);

      if (latestResume?.target_role) {
        candidateContext.target_role = latestResume.target_role;
      }
      candidateContext.weak_areas = topicStats.filter((t) => (t.avg_score ?? 10) < 7.0).map((t) => t._id);
      if (avgRes.length && avgRes[0].avg !== null) {
        candidateContext.avg_score = Number(Number(avgRes[0].avg).toFixed(1));
      }
    } catch {
      // Proceed gracefully with default context
    }
  }

  try {
    const responseData = await aiService.chatWithAssistant({
      userMessage,
      history,
      candidateContext,
    });
    return res.status(200).json({ status: 'success', data: responseData });
  } catch (err) {
    return res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
}

export async function ragStatus(req, res) {
  try {
    const status = await getRagStatus(req.currentUser?.id);
    return res.status(200).json({ status: 'success', data: status });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}

export async function ragIngest(req, res) {
  try {
    const force = Boolean(req.body?.force);
    const result = await indexKnowledgeBase({ force });
    return res.status(200).json({
      status: 'success',
      message: 'RAG knowledge base indexed successfully.',
      data: result,
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}

export async function ragSearch(req, res) {
  const query = String(req.query?.q || req.body?.query || '').trim();
  if (!query) {
    return res.status(400).json({ status: 'error', message: 'Query text is required.' });
  }
  try {
    const chunks = await retrieveRelevantContext(query, {
      userId: req.currentUser?.id,
      topK: parseInt(req.query?.k || '4', 10) || 4,
    });
    return res.status(200).json({ status: 'success', data: { chunks } });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}
