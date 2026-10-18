import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import * as services from '../api/services.js';

describe('Frontend API Services & Contract Verification', () => {
  it('Auth services exports all required functions', () => {
    assert.equal(typeof services.loginUser, 'function');
    assert.equal(typeof services.registerUser, 'function');
    assert.equal(typeof services.getUserProfile, 'function');
    assert.equal(typeof services.updateUserProfile, 'function');
  });

  it('Property services exports all CRUD functions', () => {
    assert.equal(typeof services.getProperties, 'function');
    assert.equal(typeof services.getPropertyById, 'function');
    assert.equal(typeof services.createProperty, 'function');
    assert.equal(typeof services.updateProperty, 'function');
    assert.equal(typeof services.deleteProperty, 'function');
  });

  it('Appointment services exports lifecycle functions', () => {
    assert.equal(typeof services.createAppointment, 'function');
    assert.equal(typeof services.getRequesterAppointments, 'function');
    assert.equal(typeof services.getOwnerAppointments, 'function');
    assert.equal(typeof services.getAppointmentById, 'function');
    assert.equal(typeof services.confirmAppointment, 'function');
    assert.equal(typeof services.completeAppointment, 'function');
    assert.equal(typeof services.cancelAppointment, 'function');
  });

  it('Inquiry and Notification services are exported', () => {
    assert.equal(typeof services.createInquiry, 'function');
    assert.equal(typeof services.getBuyerInquiries, 'function');
    assert.equal(typeof services.getOwnerInquiries, 'function');
    assert.equal(typeof services.getNotifications, 'function');
    assert.equal(typeof services.markNotificationAsRead, 'function');
    assert.equal(typeof services.markAllNotificationsAsRead, 'function');
  });

  it('Admin and Analytics services are exported', () => {
    assert.equal(typeof services.getAdminStats, 'function');
    assert.equal(typeof services.getAdminProperties, 'function');
    assert.equal(typeof services.getAdminUsers, 'function');
    assert.equal(typeof services.getMonthlyAnalytics, 'function');
  });
});
