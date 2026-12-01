import api from './api';

export const analyticsService = {
  /**
   * Fetch dynamically calculated dashboard metrics
   */
  async getDashboard() {
    const response = await api.get('/analytics/dashboard');
    return response.data;
  },

  /**
   * Fetch performance analytics
   */
  async getPerformance() {
    const response = await api.get('/analytics/performance');
    return response.data;
  },

  /**
   * Fetch topic-wise analytics
   */
  async getTopics() {
    const response = await api.get('/analytics/topics');
    return response.data;
  },
};

export default analyticsService;
