import api from './api';

export const interviewService = {
  /**
   * Start a new AI mock interview session
   */
  async startInterview(config) {
    const response = await api.post('/interviews', config, { timeout: 45000 });
    return response.data;
  },

  /**
   * Submit an answer to the current active question
   */
  async submitAnswer(interviewId, questionIndex, submittedAnswer) {
    const response = await api.post(
      `/interviews/${interviewId}/answers`,
      {
        question_index: questionIndex,
        submitted_answer: submittedAnswer,
      },
      { timeout: 45000 }
    );
    return response.data;
  },

  /**
   * Complete interview and retrieve final evaluation report
   */
  async completeInterview(interviewId) {
    const response = await api.post(`/interviews/${interviewId}/complete`);
    return response.data;
  },

  /**
   * Fetch all previous interview sessions for the user
   */
  async getInterviews() {
    const response = await api.get('/interviews');
    return response.data;
  },

  /**
   * Fetch a specific interview by ID
   */
  async getInterviewById(interviewId) {
    const response = await api.get(`/interviews/${interviewId}`);
    return response.data;
  },
};

export default interviewService;
