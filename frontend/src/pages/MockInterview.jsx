import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Sparkles, ArrowLeft, Loader2 } from 'lucide-react';
import { useToast } from '../context/ToastContext';
import interviewService from '../services/interviewService';
import InterviewConfigCard from '../components/interview/InterviewConfigCard';
import QuestionSessionCard from '../components/interview/QuestionSessionCard';
import AnswerFeedbackCard from '../components/interview/AnswerFeedbackCard';
import InterviewReportCard from '../components/interview/InterviewReportCard';

export default function MockInterview() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const toast = useToast();

  // Workflow stage: 'CONFIG' | 'QUESTION' | 'FEEDBACK' | 'REPORT'
  const [stage, setStage] = useState('CONFIG');

  const [interviewSession, setInterviewSession] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [latestEvaluation, setLatestEvaluation] = useState(null);
  const [answersHistory, setAnswersHistory] = useState([]);
  const [finalReport, setFinalReport] = useState(null);

  const [isStarting, setIsStarting] = useState(false);
  const [isEvaluating, setIsEvaluating] = useState(false);
  const [isCompleting, setIsCompleting] = useState(false);

  // If URL has ?session=<id>, load that completed session directly
  const sessionId = searchParams.get('session');
  useEffect(() => {
    if (sessionId) {
      async function loadSession() {
        try {
          const res = await interviewService.getInterviewById(sessionId);
          if (res.status === 'success') {
            const data = res.data;
            setInterviewSession(data);
            setAnswersHistory(data.answers || []);
            setFinalReport(data.final_report || null);
            setStage('REPORT');
          }
        } catch (err) {
          toast.error('Could not load existing interview session.');
        }
      }
      loadSession();
    }
  }, [sessionId, toast]);

  // 1. Start Interview Handler
  const handleStartInterview = async (config) => {
    setIsStarting(true);
    try {
      const res = await interviewService.startInterview(config);
      if (res.status === 'success') {
        const interview = res.data.interview;
        const qList = interview.questions || [];
        setInterviewSession(interview);
        setQuestions(qList);
        setCurrentIndex(0);
        setAnswersHistory([]);
        setLatestEvaluation(null);
        setFinalReport(null);
        setStage('QUESTION');
        toast.success(`Mock interview configured! ${qList.length} questions prepared.`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to initialize AI interview.');
    } finally {
      setIsStarting(false);
    }
  };

  // 2. Submit Question Answer Handler
  const handleSubmitAnswer = async (submittedText) => {
    if (!interviewSession) return;
    setIsEvaluating(true);

    try {
      const interviewId = interviewSession.id || interviewSession._id;
      const res = await interviewService.submitAnswer(interviewId, currentIndex, submittedText);

      if (res.status === 'success') {
        const evalData = res.data;
        setLatestEvaluation(evalData);
        setAnswersHistory((prev) => [
          ...prev,
          {
            question: questions[currentIndex]?.question,
            topic: questions[currentIndex]?.topic,
            submitted_answer: submittedText,
            score: evalData.score,
            feedback: evalData.feedback,
          },
        ]);
        setStage('FEEDBACK');
        toast.info(`Answer evaluated! Score: ${evalData.score}/10`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to evaluate answer with AI.');
    } finally {
      setIsEvaluating(false);
    }
  };

  // 3. Continue to Next Question or Finalize
  const handleContinue = async () => {
    if (!latestEvaluation) return;

    if (latestEvaluation.has_next) {
      // Advance to next question
      setCurrentIndex((prev) => prev + 1);
      setLatestEvaluation(null);
      setStage('QUESTION');
    } else {
      // Finalize and generate report
      setIsCompleting(true);
      try {
        const interviewId = interviewSession.id || interviewSession._id;
        const res = await interviewService.completeInterview(interviewId);
        if (res.status === 'success') {
          setFinalReport(res.data.final_report);
          setStage('REPORT');
          toast.success('Interview complete! Your evaluation report is ready.');
        }
      } catch (err) {
        toast.error('Failed to finalize interview report.');
      } finally {
        setIsCompleting(false);
      }
    }
  };

  // Reset to configuration
  const handleRetake = () => {
    setInterviewSession(null);
    setQuestions([]);
    setCurrentIndex(0);
    setLatestEvaluation(null);
    setAnswersHistory([]);
    setFinalReport(null);
    setStage('CONFIG');
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Top Breadcrumb & Status */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          {stage !== 'CONFIG' && stage !== 'REPORT' && (
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to exit? Your active progress will be lost.')) {
                  handleRetake();
                }
              }}
              className="p-2 text-slate-500 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          )}
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 block">
              {stage === 'CONFIG'
                ? 'Step 1: Setup'
                : stage === 'QUESTION'
                ? `Step 2: Question ${currentIndex + 1} of ${questions.length}`
                : stage === 'FEEDBACK'
                ? 'Step 3: Instant AI Feedback'
                : 'Step 4: Final Evaluation'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-heading text-slate-900 tracking-tight">
              AI Mock Interview Studio
            </h1>
          </div>
        </div>

        {interviewSession && (
          <div className="hidden sm:flex items-center gap-2 text-xs font-semibold px-3 py-1.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{interviewSession.job_role}</span>
          </div>
        )}
      </div>

      {/* Dynamic Stage Render */}
      {stage === 'CONFIG' && (
        <InterviewConfigCard onStart={handleStartInterview} isStarting={isStarting} />
      )}

      {stage === 'QUESTION' && questions[currentIndex] && (
        <QuestionSessionCard
          question={questions[currentIndex]}
          questionIndex={currentIndex}
          totalQuestions={questions.length}
          onSubmitAnswer={handleSubmitAnswer}
          isEvaluating={isEvaluating}
          onCancel={handleRetake}
        />
      )}

      {stage === 'FEEDBACK' && latestEvaluation && (
        <AnswerFeedbackCard
          feedback={latestEvaluation.feedback}
          score={latestEvaluation.score}
          hasNext={latestEvaluation.has_next}
          onContinue={handleContinue}
          isCompleting={isCompleting}
        />
      )}

      {stage === 'REPORT' && (
        <InterviewReportCard
          report={finalReport}
          interview={interviewSession}
          answers={answersHistory}
          onRetake={handleRetake}
        />
      )}
    </div>
  );
}
