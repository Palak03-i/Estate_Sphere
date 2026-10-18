import Notification from '../models/Notification.js';
import sendEmail from './sendEmail.js';

const createNotification = async ({
  userId,
  email,
  type,
  title,
  message,
  relatedPropertyId = null,
  relatedInquiryId = null,
  relatedAppointmentId = null,
}) => {
  try {
    // 1. Create in-app notification
    const notification = await Notification.create({
      user_id: userId,
      type,
      title,
      message,
      related_property_id: relatedPropertyId,
      related_inquiry_id: relatedInquiryId,
      related_appointment_id: relatedAppointmentId,
      is_read: false,
    });

    // 2. Send email notification
    if (email) {
      try {
        await sendEmail({
          email,
          subject: title,
          message,
          html: `
            <div style="font-family: Arial, sans-serif; line-height: 1.6;">
              <h2>${title}</h2>
              <p>${message}</p>
              <p>
                Regards,<br>
                <strong>EstateSphere Team</strong>
              </p>
            </div>
          `,
        });
      } catch (emailError) {
        // Email failure should not remove the in-app notification
        console.error(
          'Email notification failed:',
          emailError.message
        );
      }
    }

    return notification;
  } catch (error) {
    console.error(
      'Notification creation failed:',
      error.message
    );

    return null;
  }
};

export default createNotification;