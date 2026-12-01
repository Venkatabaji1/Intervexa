import api from './api';

export const aiService = {
  /**
   * Send a message to the conversational AI interview assistant.
   * @param {string} message - User message
   * @param {Array<{role: string, content: string}>} history - Previous messages
   */
  async chatWithAssistant(message, history = []) {
    const response = await api.post('/ai/chat', { message, history }, { timeout: 45000 });
    return response.data?.data || response.data;
  },

  /**
   * Request direct AI question generation.
   */
  async generateQuestions(config) {
    const response = await api.post('/ai/generate-questions', config);
    return response.data?.data?.questions || response.data?.questions || [];
  },

  /**
   * Request direct AI answer evaluation.
   */
  async evaluateAnswer(payload) {
    const response = await api.post('/ai/evaluate-answer', payload);
    return response.data?.data || response.data;
  },

  /**
   * Fetch live RAG knowledge base status from MongoDB.
   */
  async getRagStatus() {
    const response = await api.get('/ai/rag/status');
    return response.data?.data || response.data;
  }
};

export default aiService;
