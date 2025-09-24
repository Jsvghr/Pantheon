import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  withCredentials: true,
});

// Blog
export const fetchBlogPosts = (params) => api.get('/blog', { params });
export const fetchBlogPost = (id) => api.get(`/blog/${id}`);
export const createBlogPost = (data) => api.post('/blog', data);
export const updateBlogPost = (id, data) => api.put(`/blog/${id}`, data);
export const deleteBlogPost = (id) => api.delete(`/blog/${id}`);

// Tickets (to be implemented)
export const fetchTickets = (params) => api.get('/tickets', { params });
export const fetchTicket = (id) => api.get(`/tickets/${id}`);
export const createTicket = (data) => api.post('/tickets', data);
export const updateTicket = (id, data) => api.put(`/tickets/${id}`, data);
export const deleteTicket = (id) => api.delete(`/tickets/${id}`);

// Notifications (to be implemented)
export const fetchNotifications = () => api.get('/notifications');

export default api;
