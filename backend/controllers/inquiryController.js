import Inquiry from '../models/Inquiry.js';
import Property from '../models/Property.js';

import createNotification from '../utils/notificationService.js';

// CREATE INQUIRY
export const createInquiry = async (req, res) => {
  try {
    const { property_id, message } = req.body;

    if (!property_id || !message) {
      return res.status(400).json({
        message: 'Property ID and inquiry message are required',
      });
    }

    const property = await Property.findById(property_id).populate(
      'owner_id',
      'name email phone'
    );

    if (!property) {
      return res.status(404).json({
        message: 'Property not found',
      });
    }

    if (property.status !== 'approved') {
      return res.status(400).json({
        message:
          'Inquiry can only be sent for an approved property',
      });
    }

    if (
      property.owner_id._id.toString() ===
      req.user._id.toString()
    ) {
      return res.status(400).json({
        message: 'You cannot send an inquiry for your own property',
      });
    }

    const inquiry = await Inquiry.create({
      property_id,
      buyer_id: req.user._id,
      owner_id: property.owner_id._id,
      message,
      status: 'pending',
    });

    const populatedInquiry = await Inquiry.findById(inquiry._id)
      .populate('property_id', 'title city price')
      .populate('buyer_id', 'name email phone role')
      .populate('owner_id', 'name email phone');

    // SEND NEW INQUIRY NOTIFICATION TO OWNER
    await createNotification({
      userId: property.owner_id._id,
      email: property.owner_id.email,
      type: 'new_inquiry',
      title: 'New Property Inquiry',
      message: `${req.user.name || 'A user'} has sent a new inquiry for your property "${property.title}".`,
      relatedPropertyId: property._id,
      relatedInquiryId: inquiry._id,
    });

    res.status(201).json({
      message: 'Inquiry submitted successfully',
      inquiry: populatedInquiry,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message || 'Failed to submit inquiry',
    });
  }
};

// GET BUYER / RENTER INQUIRIES
export const getBuyerInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find({
      buyer_id: req.user._id,
    })
      .populate(
        'property_id',
        'title city price image_urls status'
      )
      .populate('owner_id', 'name email phone')
      .sort({ createdAt: -1 });

    res.status(200).json(inquiries);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Failed to get buyer inquiries',
    });
  }
};

// GET OWNER INQUIRIES
export const getOwnerInquiries = async (req, res) => {
  try {
    const inquiries = await Inquiry.find({
      owner_id: req.user._id,
    })
      .populate(
        'property_id',
        'title city price image_urls status'
      )
      .populate('buyer_id', 'name email phone role')
      .sort({ createdAt: -1 });

    res.status(200).json(inquiries);
  } catch (error) {
    res.status(500).json({
      message: error.message || 'Failed to get owner inquiries',
    });
  }
};

// GET SINGLE INQUIRY
export const getInquiryById = async (req, res) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id)
      .populate(
        'property_id',
        'title city price image_urls status'
      )
      .populate('buyer_id', 'name email phone role')
      .populate('owner_id', 'name email phone');

    if (!inquiry) {
      return res.status(404).json({
        message: 'Inquiry not found',
      });
    }

    const isBuyer =
      inquiry.buyer_id._id.toString() ===
      req.user._id.toString();

    const isOwner =
      inquiry.owner_id._id.toString() ===
      req.user._id.toString();

    if (!isBuyer && !isOwner) {
      return res.status(403).json({
        message: 'Not authorized to view this inquiry',
      });
    }

    res.status(200).json(inquiry);
  } catch (error) {
    res.status(400).json({
      message: 'Invalid inquiry ID',
    });
  }
};

// RESPOND TO INQUIRY
export const respondToInquiry = async (req, res) => {
  try {
    const { response } = req.body;

    if (!response) {
      return res.status(400).json({
        message: 'Response message is required',
      });
    }

    const inquiry = await Inquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({
        message: 'Inquiry not found',
      });
    }

    if (
      inquiry.owner_id.toString() !==
      req.user._id.toString()
    ) {
      return res.status(403).json({
        message:
          'Only the property owner can respond to this inquiry',
      });
    }

    inquiry.response = response;
    inquiry.status = 'responded';

    await inquiry.save();

    const updatedInquiry = await Inquiry.findById(inquiry._id)
      .populate(
        'property_id',
        'title city price image_urls status'
      )
      .populate('buyer_id', 'name email phone role')
      .populate('owner_id', 'name email phone');

    // SEND INQUIRY RESPONSE NOTIFICATION TO BUYER / RENTER
    await createNotification({
      userId: updatedInquiry.buyer_id._id,
      email: updatedInquiry.buyer_id.email,
      type: 'inquiry_response',
      title: 'Inquiry Response Received',
      message: `The owner has responded to your inquiry for "${updatedInquiry.property_id.title}". Response: ${response}`,
      relatedPropertyId: updatedInquiry.property_id._id,
      relatedInquiryId: updatedInquiry._id,
    });

    res.status(200).json({
      message: 'Inquiry response submitted successfully',
      inquiry: updatedInquiry,
    });
  } catch (error) {
    res.status(400).json({
      message:
        error.message || 'Failed to respond to inquiry',
    });
  }
};

// CLOSE INQUIRY
export const closeInquiry = async (req, res) => {
  try {
    const inquiry = await Inquiry.findById(req.params.id);

    if (!inquiry) {
      return res.status(404).json({
        message: 'Inquiry not found',
      });
    }

    const isBuyer =
      inquiry.buyer_id.toString() ===
      req.user._id.toString();

    const isOwner =
      inquiry.owner_id.toString() ===
      req.user._id.toString();

    if (!isBuyer && !isOwner) {
      return res.status(403).json({
        message: 'Not authorized to close this inquiry',
      });
    }

    inquiry.status = 'closed';

    await inquiry.save();

    res.status(200).json({
      message: 'Inquiry closed successfully',
      inquiry,
    });
  } catch (error) {
    res.status(400).json({
      message:
        error.message || 'Failed to close inquiry',
    });
  }
};