import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import mongoose from 'mongoose';
import User from '../models/User.js';
import Property from '../models/Property.js';
import Appointment from '../models/Appointment.js';
import Inquiry from '../models/Inquiry.js';
import Wishlist from '../models/Wishlist.js';
import Notification from '../models/Notification.js';

describe('Backend Data Models & Validation', () => {
  it('User model should require name, email, and password', () => {
    const user = new User({});
    const validationError = user.validateSync();
    assert.ok(validationError);
    assert.ok(validationError.errors.name);
    assert.ok(validationError.errors.email);
    assert.ok(validationError.errors.password);
  });

  it('User model default role should be Buyer', () => {
    const user = new User({
      name: 'Test User',
      email: 'test@example.com',
      password: 'password123',
    });
    assert.equal(user.role, 'Buyer');
    assert.equal(user.is_verified, false);
  });

  it('User model generates reset password token and hashes it', () => {
    const user = new User({
      name: 'Test User',
      email: 'reset@example.com',
      password: 'password123',
    });
    const rawToken = user.getResetPasswordToken();
    assert.ok(rawToken);
    assert.ok(user.resetPasswordToken);
    assert.ok(user.resetPasswordExpire > Date.now());
  });

  it('Property model requires title, description, price, address, city, type, owner_id', async () => {
    const property = new Property({});
    let validationError;
    try {
      await property.validate();
    } catch (err) {
      validationError = err;
    }
    assert.ok(validationError);
    assert.ok(validationError.errors.title);
    assert.ok(validationError.errors.description);
    assert.ok(validationError.errors.price);
    assert.ok(validationError.errors.address);
    assert.ok(validationError.errors.city);
    assert.ok(validationError.errors.type);
    assert.ok(validationError.errors.owner_id);
  });

  it('Property model default status should be pending', () => {
    const property = new Property({
      title: 'Luxury Villa',
      description: 'Stunning villa with pool',
      price: 15000000,
      address: '123 Palm Ave',
      city: 'Mumbai',
      type: 'Villa',
      bhk_type: '4 BHK',
      owner_id: new mongoose.Types.ObjectId(),
    });
    assert.equal(property.status, 'pending');
  });

  it('Appointment model default status should be pending', () => {
    const appointment = new Appointment({
      property_id: new mongoose.Types.ObjectId(),
      requester_id: new mongoose.Types.ObjectId(),
      owner_id: new mongoose.Types.ObjectId(),
      appointment_date: new Date(),
      appointment_time: '14:00',
    });
    assert.equal(appointment.status, 'pending');
  });

  it('Inquiry model default status should be pending', () => {
    const inquiry = new Inquiry({
      property_id: new mongoose.Types.ObjectId(),
      buyer_id: new mongoose.Types.ObjectId(),
      owner_id: new mongoose.Types.ObjectId(),
      message: 'Is this property still available?',
    });
    assert.equal(inquiry.status, 'pending');
  });

  it('Notification model default is_read should be false', () => {
    const notif = new Notification({
      user_id: new mongoose.Types.ObjectId(),
      type: 'appointment_confirmed',
      title: 'Appointment Confirmed',
      message: 'Your appointment was confirmed.',
    });
    assert.equal(notif.is_read, false);
  });
});
