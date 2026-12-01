import api from './api';

export const bookmarkService = {
  /**
   * Fetch all bookmarked questions for current user
   */
  async getBookmarks() {
    const response = await api.get('/bookmarks');
    return response.data;
  },

  /**
   * Bookmark a question
   */
  async addBookmark(questionId) {
    const response = await api.post('/bookmarks', { question_id: questionId });
    return response.data;
  },

  /**
   * Remove a bookmark by question_id or bookmark_id
   */
  async removeBookmark(id) {
    const response = await api.delete(`/bookmarks/${id}`);
    return response.data;
  },
};

export default bookmarkService;
