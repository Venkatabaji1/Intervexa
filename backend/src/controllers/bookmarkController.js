import mongoose from 'mongoose';
import { isDBConnected } from '../config/db.js';
import Bookmark from '../models/Bookmark.js';
import Question from '../models/Question.js';
import { serializeDoc } from '../utils/serialize.js';

export async function addBookmark(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  const questionId = req.body?.question_id;
  if (!mongoose.Types.ObjectId.isValid(questionId)) {
    return res.status(400).json({ status: 'error', message: 'Invalid question ID.' });
  }

  try {
    const question = await Question.findById(questionId).lean();
    if (!question) {
      return res.status(404).json({ status: 'error', message: 'Question not found.' });
    }

    const result = await Bookmark.updateOne(
      { user_id: req.currentUser.id, question_id: questionId },
      { $setOnInsert: { created_at: new Date() } },
      { upsert: true }
    );

    return res.status(result.upsertedCount ? 201 : 200).json({
      status: 'success',
      message: 'Question bookmarked successfully.',
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}

export async function removeBookmark(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ status: 'error', message: 'Invalid identifier provided.' });
  }

  try {
    const oid = new mongoose.Types.ObjectId(id);
    const result = await Bookmark.deleteOne({
      user_id: req.currentUser.id,
      $or: [{ question_id: oid }, { _id: oid }],
    });

    if (result.deletedCount > 0) {
      return res.status(200).json({ status: 'success', message: 'Bookmark removed.' });
    }
    return res.status(404).json({ status: 'error', message: 'Bookmark not found or already removed.' });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}

export async function getBookmarks(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  try {
    const bookmarks = await Bookmark.find({ user_id: req.currentUser.id })
      .sort({ created_at: -1 })
      .lean();
    const questionIds = bookmarks.map((b) => b.question_id);
    const questions = await Question.find({ _id: { $in: questionIds } }).lean();
    const qMap = new Map(questions.map((q) => [String(q._id), serializeDoc(q)]));

    const bookmarkedQuestions = [];
    for (const b of bookmarks) {
      const q = qMap.get(String(b.question_id));
      if (q) {
        bookmarkedQuestions.push({
          ...q,
          is_bookmarked: true,
          bookmark_id: String(b._id),
        });
      }
    }

    return res.status(200).json({
      status: 'success',
      data: {
        bookmarks: bookmarkedQuestions,
        total: bookmarkedQuestions.length,
      },
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}
