import Appointment from '../models/Appointment.js';
import Property from '../models/Property.js';

import createNotification from '../utils/notificationService.js';

// ============================================================
// CREATE APPOINTMENT
// ============================================================

export const createAppointment = async (req, res) => {
  try {
    const {
      property_id,
      appointment_date,
      appointment_time,
      purpose,
      notes,
    } = req.body;

    // Validate required fields
    if (!property_id || !appointment_date || !appointment_time) {
      return res.status(400).json({
        message:
          'Property ID, appointment date and appointment time are required',
      });
    }

    // Check property and get owner details
    const property = await Property.findById(property_id).populate(
      'owner_id',
      'name email phone'
    );

    if (!property) {
      return res.status(404).json({
        message: 'Property not found',
      });
    }

    // Appointment only for approved properties
    if (property.status !== 'approved') {
      return res.status(400).json({
        message:
          'Appointment can only be requested for an approved property',
      });
    }

    // Owner cannot book appointment for own property
    if (
      property.owner_id._id.toString() ===
      req.user._id.toString()
    ) {
      return res.status(400).json({
        message: 'You cannot book an appointment for your own property',
      });
    }

    // Validate appointment date
    const appointmentDate = new Date(appointment_date);

    if (isNaN(appointmentDate.getTime())) {
      return res.status(400).json({
        message: 'Invalid appointment date',
      });
    }

    // Date cannot be in the past
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    appointmentDate.setHours(0, 0, 0, 0);

    if (appointmentDate < today) {
      return res.status(400).json({
        message: 'Appointment date cannot be in the past',
      });
    }

    // Create appointment
    const appointment = await Appointment.create({
      property_id,
      requester_id: req.user._id,
      owner_id: property.owner_id._id,
      appointment_date,
      appointment_time,
      purpose: purpose || '',
      notes: notes || '',
      status: 'pending',
    });

    // Populate related information
    const populatedAppointment = await Appointment.findById(
      appointment._id
    )
      .populate(
        'property_id',
        'title city price image_urls status'
      )
      .populate('requester_id', 'name email phone role')
      .populate('owner_id', 'name email phone');

    // ========================================================
    // SEND APPOINTMENT REQUEST NOTIFICATION TO OWNER
    // ========================================================

    await createNotification({
      userId: property.owner_id._id,
      email: property.owner_id.email,
      type: 'appointment_request',
      title: 'New Appointment Request',
      message: `${req.user.name || 'A user'} has requested an appointment for your property "${property.title}" on ${appointmentDate.toLocaleDateString()} at ${appointment_time}.`,
      relatedPropertyId: property._id,
      relatedAppointmentId: appointment._id,
    });

    res.status(201).json({
      message: 'Appointment request submitted successfully',
      appointment: populatedAppointment,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || 'Failed to create appointment',
    });
  }
};

// ============================================================
// GET REQUESTER'S APPOINTMENTS
// ============================================================

export const getRequesterAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      requester_id: req.user._id,
    })
      .populate(
        'property_id',
        'title city price image_urls status'
      )
      .populate('owner_id', 'name email phone')
      .sort({
        appointment_date: 1,
        appointment_time: 1,
      });

    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({
      message:
        error.message || 'Failed to get requester appointments',
    });
  }
};

// ============================================================
// GET OWNER'S APPOINTMENTS
// ============================================================

export const getOwnerAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find({
      owner_id: req.user._id,
    })
      .populate(
        'property_id',
        'title city price image_urls status'
      )
      .populate('requester_id', 'name email phone role')
      .sort({
        appointment_date: 1,
        appointment_time: 1,
      });

    res.status(200).json(appointments);
  } catch (error) {
    res.status(500).json({
      message:
        error.message || 'Failed to get owner appointments',
    });
  }
};

// ============================================================
// GET SINGLE APPOINTMENT
// ============================================================

export const getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate(
        'property_id',
        'title city price image_urls status'
      )
      .populate('requester_id', 'name email phone role')
      .populate('owner_id', 'name email phone');

    if (!appointment) {
      return res.status(404).json({
        message: 'Appointment not found',
      });
    }

    const isRequester =
      appointment.requester_id._id.toString() ===
      req.user._id.toString();

    const isOwner =
      appointment.owner_id._id.toString() ===
      req.user._id.toString();

    if (!isRequester && !isOwner) {
      return res.status(403).json({
        message: 'Not authorized to view this appointment',
      });
    }

    res.status(200).json(appointment);
  } catch (error) {
    res.status(400).json({
      message: 'Invalid appointment ID',
    });
  }
};

// ============================================================
// CONFIRM APPOINTMENT
// ============================================================

export const confirmAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        message: 'Appointment not found',
      });
    }

    // Only owner can confirm
    if (
      appointment.owner_id.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message:
          'Only the property owner can confirm this appointment',
      });
    }

    if (appointment.status !== 'pending') {
      return res.status(400).json({
        message:
          'Only pending appointments can be confirmed',
      });
    }

    appointment.status = 'confirmed';

    await appointment.save();

    const updatedAppointment = await Appointment.findById(
      appointment._id
    )
      .populate(
        'property_id',
        'title city price image_urls status'
      )
      .populate('requester_id', 'name email phone role')
      .populate('owner_id', 'name email phone');

    // ========================================================
    // SEND CONFIRMATION NOTIFICATION TO REQUESTER
    // ========================================================

    await createNotification({
      userId: updatedAppointment.requester_id._id,
      email: updatedAppointment.requester_id.email,
      type: 'appointment_confirmed',
      title: 'Appointment Confirmed',
      message: `Your appointment for "${updatedAppointment.property_id.title}" has been confirmed by the property owner for ${new Date(updatedAppointment.appointment_date).toLocaleDateString()} at ${updatedAppointment.appointment_time}.`,
      relatedPropertyId: updatedAppointment.property_id._id,
      relatedAppointmentId: updatedAppointment._id,
    });

    res.status(200).json({
      message: 'Appointment confirmed successfully',
      appointment: updatedAppointment,
    });
  } catch (error) {
    res.status(400).json({
      message:
        error.message || 'Failed to confirm appointment',
    });
  }
};

// ============================================================
// CANCEL APPOINTMENT
// ============================================================

export const cancelAppointment = async (req, res) => {
  try {
    const { cancellation_reason } = req.body;

    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        message: 'Appointment not found',
      });
    }

    const isRequester =
      appointment.requester_id.toString() ===
      req.user._id.toString();

    const isOwner =
      appointment.owner_id.toString() ===
      req.user._id.toString();

    if (!isRequester && !isOwner) {
      return res.status(403).json({
        message:
          'Not authorized to cancel this appointment',
      });
    }

    if (appointment.status === 'completed') {
      return res.status(400).json({
        message:
          'Completed appointments cannot be cancelled',
      });
    }

    if (appointment.status === 'cancelled') {
      return res.status(400).json({
        message: 'Appointment is already cancelled',
      });
    }

    appointment.status = 'cancelled';
    appointment.cancellation_reason =
      cancellation_reason || '';

    await appointment.save();

    // Get complete appointment details for notification
    const updatedAppointment = await Appointment.findById(
      appointment._id
    )
      .populate(
        'property_id',
        'title city price image_urls status'
      )
      .populate('requester_id', 'name email phone role')
      .populate('owner_id', 'name email phone');

    // ========================================================
    // SEND CANCELLATION NOTIFICATION TO OTHER PARTY
    // ========================================================

    const cancelledByRequester = isRequester;

    const recipient = cancelledByRequester
      ? updatedAppointment.owner_id
      : updatedAppointment.requester_id;

    const cancelledByName = cancelledByRequester
      ? updatedAppointment.requester_id.name
      : updatedAppointment.owner_id.name;

    await createNotification({
      userId: recipient._id,
      email: recipient.email,
      type: 'appointment_cancelled',
      title: 'Appointment Cancelled',
      message: `The appointment for "${updatedAppointment.property_id.title}" scheduled for ${new Date(updatedAppointment.appointment_date).toLocaleDateString()} at ${updatedAppointment.appointment_time} has been cancelled by ${cancelledByName || 'the other party'}.${cancellation_reason ? ` Reason: ${cancellation_reason}` : ''}`,
      relatedPropertyId: updatedAppointment.property_id._id,
      relatedAppointmentId: updatedAppointment._id,
    });

    res.status(200).json({
      message: 'Appointment cancelled successfully',
      appointment: updatedAppointment,
    });
  } catch (error) {
    res.status(400).json({
      message:
        error.message || 'Failed to cancel appointment',
    });
  }
};

// ============================================================
// COMPLETE APPOINTMENT
// ============================================================

export const completeAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);

    if (!appointment) {
      return res.status(404).json({
        message: 'Appointment not found',
      });
    }

    // Only owner can mark appointment completed
    if (
      appointment.owner_id.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message:
          'Only the property owner can complete this appointment',
      });
    }

    if (appointment.status !== 'confirmed') {
      return res.status(400).json({
        message:
          'Only confirmed appointments can be completed',
      });
    }

    appointment.status = 'completed';

    await appointment.save();

    const updatedAppointment = await Appointment.findById(
      appointment._id
    )
      .populate(
        'property_id',
        'title city price image_urls status'
      )
      .populate('requester_id', 'name email phone role')
      .populate('owner_id', 'name email phone');

    // ========================================================
    // SEND COMPLETION NOTIFICATION TO REQUESTER
    // ========================================================

    await createNotification({
      userId: updatedAppointment.requester_id._id,
      email: updatedAppointment.requester_id.email,
      type: 'appointment_completed',
      title: 'Appointment Completed',
      message: `Your appointment for "${updatedAppointment.property_id.title}" has been marked as completed.`,
      relatedPropertyId: updatedAppointment.property_id._id,
      relatedAppointmentId: updatedAppointment._id,
    });

    res.status(200).json({
      message: 'Appointment completed successfully',
      appointment: updatedAppointment,
    });
  } catch (error) {
    res.status(400).json({
      message:
        error.message || 'Failed to complete appointment',
    });
  }
};