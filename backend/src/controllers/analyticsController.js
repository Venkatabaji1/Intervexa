import mongoose from 'mongoose';
import { isDBConnected } from '../config/db.js';
import Answer from '../models/Answer.js';
import Interview from '../models/Interview.js';
import Bookmark from '../models/Bookmark.js';
import Question from '../models/Question.js';
import ResumeAnalysis from '../models/ResumeAnalysis.js';
import { serializeDocs } from '../utils/serialize.js';

export async function getDashboard(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }

  try {
    const oid = new mongoose.Types.ObjectId(req.currentUser.id);

    const [
      totalQuestionsAttempted,
      totalInterviews,
      completedInterviews,
      interviewScoreRes,
      topicStats,
      recentInterviews,
      latestInterview,
      totalBookmarks,
      latestResume,
    ] = await Promise.all([
      Answer.countDocuments({ user_id: oid }),
      Interview.countDocuments({ user_id: oid }),
      Interview.countDocuments({ user_id: oid, status: 'completed' }),
      Interview.aggregate([
        { $match: { user_id: oid, status: 'completed' } },
        { $group: { _id: null, avg_score: { $avg: '$overall_score' } } },
      ]),
      Answer.aggregate([
        { $match: { user_id: oid, topic: { $exists: true, $ne: '' } } },
        { $group: { _id: '$topic', avg_score: { $avg: '$score' }, questions_count: { $sum: 1 } } },
        { $sort: { avg_score: -1 } },
      ]),
      Interview.find({ user_id: oid }).sort({ created_at: -1 }).limit(5).lean(),
      Interview.findOne({ user_id: oid, status: 'completed' }).sort({ created_at: -1 }).lean(),
      Bookmark.countDocuments({ user_id: oid }),
      ResumeAnalysis.findOne({ user_id: oid }).sort({ created_at: -1 }).lean(),
    ]);

    let averageScore = 0.0;
    if (interviewScoreRes.length && interviewScoreRes[0].avg_score !== null) {
      averageScore = Number(Number(interviewScoreRes[0].avg_score).toFixed(1));
    } else if (totalQuestionsAttempted > 0) {
      const ansScore = await Answer.aggregate([
        { $match: { user_id: oid } },
        { $group: { _id: null, avg_score: { $avg: '$score' } } },
      ]);
      if (ansScore.length && ansScore[0].avg_score !== null) {
        averageScore = Number(Number(ansScore[0].avg_score).toFixed(1));
      }
    }

    const totalPracticeMinutes = completedInterviews * 15 + totalQuestionsAttempted * 3;
    let practiceTimeStr = '0 mins';
    if (totalPracticeMinutes >= 60) {
      const hrs = Math.floor(totalPracticeMinutes / 60);
      const mins = totalPracticeMinutes % 60;
      practiceTimeStr = mins > 0 ? `${hrs}h ${mins}m` : `${hrs} hrs`;
    } else if (totalPracticeMinutes > 0) {
      practiceTimeStr = `${totalPracticeMinutes} mins`;
    }

    const strongTopics = [];
    const weakTopics = [];
    for (const item of topicStats) {
      const score = Number(Number(item.avg_score).toFixed(1));
      const entry = { topic: item._id, score, questions_attempted: item.questions_count };
      if (score >= 7.0) strongTopics.push(entry);
      else weakTopics.push(entry);
    }

    let recommendedTopics = [];
    if (weakTopics.length) {
      recommendedTopics = weakTopics.slice(0, 3).map((wt) => ({
        topic: wt.topic,
        reason: `Current average score is ${wt.score}/10. Strengthen your mastery.`,
      }));
    } else {
      const dbTopics = await Question.aggregate([
        { $group: { _id: '$topic', category: { $first: '$category' }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 4 },
      ]);
      recommendedTopics = dbTopics.map((t) => ({
        topic: t._id,
        category: t.category || 'Technical',
        reason: `${t.count} practice questions available in your database`,
      }));
    }

    const latestPerformance = latestInterview
      ? {
          job_role: latestInterview.job_role || 'Technical Interview',
          score: Number(Number(latestInterview.overall_score || 0).toFixed(1)),
          date: latestInterview.created_at ? new Date(latestInterview.created_at).toISOString() : '',
          interview_type: latestInterview.interview_type || 'Technical',
          experience_level: latestInterview.experience_level || 'Mid-Level',
        }
      : null;

    return res.status(200).json({
      status: 'success',
      data: {
        total_questions_attempted: totalQuestionsAttempted,
        total_interviews: totalInterviews,
        completed_interviews: completedInterviews,
        average_score: averageScore,
        practice_time: practiceTimeStr,
        practice_minutes: totalPracticeMinutes,
        strong_topics: strongTopics,
        weak_topics: weakTopics,
        recent_interviews: serializeDocs(recentInterviews),
        latest_performance: latestPerformance,
        recommended_topics: recommendedTopics,
        total_bookmarks: totalBookmarks,
        has_resume_analysis: Boolean(latestResume),
        latest_resume_role: latestResume?.target_role || null,
      },
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: `Failed to compute dashboard analytics: ${err.message}` });
  }
}

async function computePerformanceData(userId) {
  const oid = new mongoose.Types.ObjectId(userId);
  const [totalQuestionsAttempted, interviews, topicRecords, catRecords, history] = await Promise.all([
    Answer.countDocuments({ user_id: oid }),
    Interview.find({ user_id: oid }).sort({ created_at: 1 }).lean(),
    Answer.aggregate([
      { $match: { user_id: oid, topic: { $exists: true, $ne: '' } } },
      {
        $group: {
          _id: '$topic',
          avg_score: { $avg: '$score' },
          min_score: { $min: '$score' },
          max_score: { $max: '$score' },
          count: { $sum: 1 },
          category: { $first: '$category' },
          last_attempted: { $max: '$created_at' },
        },
      },
      { $sort: { avg_score: -1 } },
    ]),
    Answer.aggregate([
      { $match: { user_id: oid } },
      { $group: { _id: '$category', count: { $sum: 1 }, avg_score: { $avg: '$score' } } },
    ]),
    Interview.find({ user_id: oid }).sort({ created_at: -1 }).lean(),
  ]);

  const completed = interviews.filter((i) => i.status === 'completed');
  const totalInterviews = interviews.length;
  const completedCount = completed.length;
  const completionRate = totalInterviews > 0 ? Number(((completedCount / totalInterviews) * 100).toFixed(1)) : 0;

  let scores = completed.map((i) => Number(i.overall_score || 0));
  let averageScore = scores.length ? Number((scores.reduce((a, b) => a + b, 0) / scores.length).toFixed(1)) : 0;
  let highestScore = scores.length ? Number(Math.max(...scores).toFixed(1)) : 0;
  let lowestScore = scores.length ? Number(Math.min(...scores).toFixed(1)) : 0;

  if (!scores.length && totalQuestionsAttempted > 0) {
    const ansStats = await Answer.aggregate([
      { $match: { user_id: oid } },
      { $group: { _id: null, avg: { $avg: '$score' }, max: { $max: '$score' }, min: { $min: '$score' } } },
    ]);
    if (ansStats.length && ansStats[0].avg !== null) {
      averageScore = Number(Number(ansStats[0].avg).toFixed(1));
      highestScore = Number(Number(ansStats[0].max).toFixed(1));
      lowestScore = Number(Number(ansStats[0].min).toFixed(1));
    }
  }

  const progression = completed.map((item, idx) => {
    const dt = item.created_at ? new Date(item.created_at) : null;
    return {
      session_number: idx + 1,
      id: String(item._id),
      date: dt ? dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : `Session #${idx + 1}`,
      full_date: dt ? dt.toISOString().slice(0, 16).replace('T', ' ') : '',
      score: Number(Number(item.overall_score || 0).toFixed(1)),
      job_role: item.job_role || 'Interview',
      interview_type: item.interview_type || 'Technical',
      experience_level: item.experience_level || 'Mid-Level',
      total_questions: Array.isArray(item.questions) ? item.questions.length : 0,
    };
  });

  let trend = 'steady';
  let scoreDelta = 0.0;
  if (scores.length >= 2) {
    const mid = Math.max(1, Math.floor(scores.length / 2));
    const avgFirst = scores.slice(0, mid).reduce((a, b) => a + b, 0) / mid;
    const avgSecond = scores.slice(mid).reduce((a, b) => a + b, 0) / (scores.length - mid);
    scoreDelta = Number((avgSecond - avgFirst).toFixed(1));
    if (scoreDelta > 0.4) trend = 'improving';
    else if (scoreDelta < -0.4) trend = 'declining';
  }

  const topicPerformance = [];
  const strongTopics = [];
  const weakTopics = [];

  for (const tr of topicRecords) {
    const score = Number(Number(tr.avg_score || 0).toFixed(1));
    let mastery = 'Needs Focus';
    let badgeColor = 'rose';
    if (score >= 8.5) {
      mastery = 'Mastered';
      badgeColor = 'emerald';
    } else if (score >= 7.0) {
      mastery = 'Proficient';
      badgeColor = 'indigo';
    } else if (score >= 5.0) {
      mastery = 'Developing';
      badgeColor = 'amber';
    }

    const entry = {
      topic: tr._id,
      category: tr.category || 'Technical',
      average_score: score,
      highest_score: Number(Number(tr.max_score || score).toFixed(1)),
      lowest_score: Number(Number(tr.min_score || score).toFixed(1)),
      questions_attempted: tr.count || 0,
      mastery,
      badge_color: badgeColor,
      last_practiced: tr.last_attempted
        ? new Date(tr.last_attempted).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        : 'Recent',
    };
    topicPerformance.push(entry);
    if (score >= 7.0) strongTopics.push(entry);
    else weakTopics.push(entry);
  }

  const categoryBreakdown = catRecords.map((cr) => ({
    category: cr._id || 'Technical',
    count: cr.count || 0,
    avg_score: Number(Number(cr.avg_score || 0).toFixed(1)),
  }));

  return {
    summary: {
      total_interviews: totalInterviews,
      completed_interviews: completedCount,
      completion_rate: completionRate,
      total_questions_attempted: totalQuestionsAttempted,
      average_score: averageScore,
      highest_score: highestScore,
      lowest_score: lowestScore,
      trend,
      score_delta: scoreDelta,
    },
    score_progression: progression,
    topic_performance: topicPerformance,
    strong_topics: strongTopics,
    weak_topics: weakTopics,
    category_breakdown: categoryBreakdown,
    interview_history: serializeDocs(history),
  };
}

export async function getPerformance(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }
  try {
    const data = await computePerformanceData(req.currentUser.id);
    return res.status(200).json({ status: 'success', data });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}

export async function getTopicsAnalytics(req, res) {
  if (!isDBConnected()) {
    return res.status(503).json({ status: 'error', message: 'Database connection unavailable.' });
  }
  try {
    const data = await computePerformanceData(req.currentUser.id);
    return res.status(200).json({
      status: 'success',
      data: {
        topic_performance: data.topic_performance,
        strong_topics: data.strong_topics,
        weak_topics: data.weak_topics,
        category_breakdown: data.category_breakdown,
      },
    });
  } catch (err) {
    return res.status(500).json({ status: 'error', message: err.message });
  }
}
