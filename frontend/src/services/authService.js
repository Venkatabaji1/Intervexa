import api from './api';

export const authService = {
  /**
   * Register a new user account
   */
  async register({ name, email, password, confirm_password }) {
    const response = await api.post('/auth/register', {
      name,
      email,
      password,
      confirm_password,
    });
    return response.data;
  },

  /**
   * Log in an existing user
   */
  async login({ email, password }) {
    const response = await api.post('/auth/login', {
      email,
      password,
    });
    return response.data;
  },

  /**
   * Log out
   */
  async logout() {
    try {
      await api.post('/auth/logout');
    } catch {
      // Ignore network errors on logout
    } finally {
      localStorage.removeItem('intervexa_token');
      localStorage.removeItem('intervexa_user');
    }
  },

  /**
   * Fetch current authenticated user profile
   */
  async getMe() {
    const response = await api.get('/auth/me');
    return response.data;
  },
};

export default authService;
