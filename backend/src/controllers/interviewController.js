import mongoose from 'mongoose';
import { isDBConnected } from '../config/db.js';
import Interview from '../models/Interview.js';
import Answer from '../models/Answer.js';
import * as aiService from '../services/aiService.js';
import { serializeDoc, serializeDocs } from '../utils/serialize.js';

export async function startInterview(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  const {
    job_role = 'Full-Stack Developer',
    experience_level = 'Mid-Level',
    interview_type = 'Technical',
    num_questions = 5,
    difficulty = 'Intermediate',
  } = req.body || {};

  const count = Math.max(3, Math.min(10, parseInt(num_questions, 10) || 5));

  try {
    const questions = await aiService.generateInterviewQuestions({
      jobRole: job_role.trim(),
      experienceLevel: experience_level.trim(),
      interviewType: interview_type.trim(),
      numQuestions: count,
      difficulty: difficulty.trim(),
      userId: req.currentUser.id,
    });

    const interview = await Interview.create({
      user_id: req.currentUser.id,
      job_role: job_role.trim(),
      experience_level: experience_level.trim(),
      interview_type: interview_type.trim(),
      difficulty: difficulty.trim(),
      questions,
      overall_score: 0,
      status: 'in_progress',
    });

    return res.status(201).json({
      status: 'success',
      message: 'Interview session started successfully.',
      data: {
        interview: serializeDoc(interview),
        first_question: questions[0] || null,
        total_questions: questions.length,
      },
    });
  } catch (err) {
    return res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
}

export async function submitAnswer(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ status: 'error', message: 'Invalid interview ID.' });
  }

  const questionIndex = parseInt(req.body?.question_index ?? 0, 10);
  const submittedAnswer = String(req.body?.submitted_answer || '').trim();
  if (!submittedAnswer) {
    return res.status(400).json({ status: 'error', message: 'Submitted answer cannot be empty.' });
  }

  try {
    const interview = await Interview.findOne({ _id: id, user_id: req.currentUser.id });
    if (!interview) {
      return res.status(404).json({ status: 'error', message: 'Interview session not found.' });
    }

    const questions = interview.questions || [];
    if (questionIndex < 0 || questionIndex >= questions.length) {
      return res.status(400).json({ status: 'error', message: `Invalid question index ${questionIndex}.` });
    }

    const targetQ = questions[questionIndex];
    const feedback = await aiService.evaluateInterviewAnswer({
      question: targetQ.question || '',
      submittedAnswer,
      jobRole: interview.job_role,
      experienceLevel: interview.experience_level,
      userId: req.currentUser.id,
    });

    const answerDoc = await Answer.create({
      user_id: req.currentUser.id,
      interview_id: interview._id,
      question: targetQ.question || '',
      topic: targetQ.topic || 'General',
      category: interview.interview_type || 'Technical',
      submitted_answer: submittedAnswer,
      score: Number(feedback.score || 7.0),
      feedback,
    });

    const hasNext = questionIndex + 1 < questions.length;
    return res.status(201).json({
      status: 'success',
      message: 'Answer evaluated and saved.',
      data: {
        answer: serializeDoc(answerDoc),
        score: answerDoc.score,
        feedback,
        evaluation: feedback,
        question_index: questionIndex,
        has_next: hasNext,
        has_next_question: hasNext,
        next_question: hasNext ? questions[questionIndex + 1] : null,
      },
    });
  } catch (err) {
    return res.status(err.status || 500).json({ status: 'error', message: err.message });
  }
}

export async function completeInterview(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ status: 'error', message: 'Invalid interview ID.' });
  }

  try {
    const interview = await Interview.findOne({ _id: id, user_id: req.currentUser.id });
    if (!interview) {
      return res.status(404).json({ status: 'error', message: 'Interview session not found.' });
    }

    const answers = await Answer.find({ interview_id: interview._id, user_id: req.currentUser.id })
      .sort({ created_at: 1 })
      .lean();

    const report = aiService.generateFinalReport(interview.job_role, interview.experience_level, answers);

    interview.status = 'completed';
    interview.overall_score = report.overall_score;
    interview.report = report;
    interview.completed_at = new Date();
    await interview.save();

    return res.status(200).json({
      status: 'success',
      message: 'Interview completed successfully.',
      data: {
        interview: serializeDoc(interview),
        final_report: report,
        report,
        answers: serializeDocs(answers),
      },
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: `Failed to complete interview: ${err.message}` });
  }
}

export async function getInterviews(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  try {
    const interviews = await Interview.find({ user_id: req.currentUser.id })
      .sort({ created_at: -1 })
      .lean();
    return res.status(200).json({
      status: 'success',
      data: {
        interviews: serializeDocs(interviews),
        total: interviews.length,
      },
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}

export async function getInterviewById(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ status: 'error', message: 'Invalid interview ID.' });
  }

  try {
    const interview = await Interview.findOne({ _id: id, user_id: req.currentUser.id }).lean();
    if (!interview) {
      return res.status(404).json({ status: 'error', message: 'Interview session not found.' });
    }

    const answers = await Answer.find({ interview_id: interview._id, user_id: req.currentUser.id })
      .sort({ created_at: 1 })
      .lean();

    return res.status(200).json({
      status: 'success',
      data: {
        interview: serializeDoc(interview),
        final_report: interview.report || null,
        answers: serializeDocs(answers),
      },
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}
