import API from './client.js';

// Auth Services
export const loginUser = (credentials) =>
  API.post('/users/login', credentials);

export const registerUser = (userData) =>
  API.post('/users/register', userData);

export const getUserProfile = () =>
  API.get('/users/profile');

export const updateUserProfile = (data) =>
  API.put('/users/profile', data);

// Property Services
export const getProperties = (params) =>
  API.get('/properties', { params });

export const getPropertyById = (id) =>
  API.get(`/properties/${id}`);

export const createProperty = (data) =>
  API.post('/properties', data);

export const updateProperty = (id, data) =>
  API.put(`/properties/${id}`, data);

export const deleteProperty = (id) =>
  API.delete(`/properties/${id}`);

// Inquiry Services
export const createInquiry = (data) =>
  API.post('/inquiries', data);

export const getBuyerInquiries = () =>
  API.get('/inquiries/buyer');

export const getOwnerInquiries = () =>
  API.get('/inquiries/owner');

export const getInquiryById = (id) =>
  API.get(`/inquiries/${id}`);

export const respondToInquiry = (id, response) =>
  API.put(`/inquiries/${id}/respond`, { response });

export const closeInquiry = (id) =>
  API.put(`/inquiries/${id}/close`);


// Appointment Services
export const createAppointment = (data) =>
  API.post('/appointments', data);

export const getRequesterAppointments = () =>
  API.get('/appointments/requester');

export const getOwnerAppointments = () =>
  API.get('/appointments/owner');

export const getAppointmentById = (id) =>
  API.get(`/appointments/${id}`);

export const confirmAppointment = (id) =>
  API.put(`/appointments/${id}/confirm`);

export const completeAppointment = (id) =>
  API.put(`/appointments/${id}/complete`);

export const cancelAppointment = (id, cancellation_reason) =>
  API.put(`/appointments/${id}/cancel`, { cancellation_reason });


// Wishlist Services
export const getWishlist = () =>
  API.get('/wishlist');

export const addToWishlist = (propertyId) =>
  API.post(`/wishlist/${propertyId}`);

export const removeFromWishlist = (propertyId) =>
  API.delete(`/wishlist/${propertyId}`);


// Notification Services
export const getNotifications = () =>
  API.get('/notifications');

export const getUnreadNotificationCount = () =>
  API.get('/notifications/unread-count');

export const markNotificationAsRead = (id) =>
  API.put(`/notifications/${id}/read`);

export const markAllNotificationsAsRead = () =>
  API.put('/notifications/read-all');

export const deleteNotification = (id) =>
  API.delete(`/notifications/${id}`);


// Admin Services
export const getAdminStats = () =>
  API.get('/admin/stats');

export const getAdminUsers = () =>
  API.get('/admin/users');

export const deleteAdminUser = (id) =>
  API.delete(`/users/${id}`);

export const getAdminProperties = () =>
  API.get('/admin/properties');

export const updateAdminPropertyStatus = (id, status) =>
  API.put(`/admin/properties/${id}/status`, { status });

export const getAdminInquiries = () =>
  API.get('/admin/inquiries');

export const getAdminAppointments = () =>
  API.get('/admin/appointments');

// Analytics Services
export const generateMonthlyAnalytics = (data) =>
  API.post('/analytics/generate', data);

export const getMonthlyAnalytics = (month, year) =>
  API.get(`/analytics/${month}/${year}`);

export const getAllAnalytics = () =>
  API.get('/analytics');




