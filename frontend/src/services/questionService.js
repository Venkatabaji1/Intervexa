import api from './api';

export const questionService = {
  /**
   * Fetch questions with optional filters: category, topic, difficulty, search, bookmarked_only
   */
  async getQuestions(params = {}) {
    const response = await api.get('/questions', { params });
    return response.data;
  },

  /**
   * Fetch single question by ID
   */
  async getQuestionById(id) {
    const response = await api.get(`/questions/${id}`);
    return response.data;
  },

  /**
   * Add a new question to the practice bank
   */
  async createQuestion(data) {
    const response = await api.post('/questions', data);
    return response.data;
  },

  /**
   * Get list of categories
   */
  async getCategories() {
    const response = await api.get('/questions/categories');
    return response.data;
  },

  /**
   * Get list of topics (optionally filtered by category)
   */
  async getTopics(category) {
    const params = category ? { category } : {};
    const response = await api.get('/questions/topics', { params });
    return response.data;
  },

  /**
   * Mark a question completed
   */
  async markCompleted(id, submittedAnswer = '') {
    const response = await api.post(`/questions/${id}/complete`, {
      submitted_answer: submittedAnswer,
    });
    return response.data;
  },
};

export default questionService;
