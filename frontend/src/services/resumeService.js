import api from './api';

export const resumeService = {
  /**
   * Upload and analyze a PDF resume against a target job role
   */
  async uploadAndAnalyze(formData) {
    const response = await api.post('/resumes/analyze', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 45000, // 45s for PDF parsing and LLM generation
    });
    return response.data;
  },

  /**
   * Fetch all previous resume analyses for current user
   */
  async getResumes() {
    const response = await api.get('/resumes');
    return response.data;
  },

  /**
   * Fetch most recent resume analysis
   */
  async getLatestResume() {
    const response = await api.get('/resumes/latest');
    return response.data;
  },

  /**
   * Fetch a specific resume analysis by ID
   */
  async getResumeById(id) {
    const response = await api.get(`/resumes/${id}`);
    return response.data;
  },
};

export default resumeService;
