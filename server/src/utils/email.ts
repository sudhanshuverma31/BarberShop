import nodemailer from 'nodemailer';
import dotenv from 'dotenv';
dotenv.config();

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: parseInt(process.env.EMAIL_PORT || '2525'),
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const getBaseTemplate = (content: string) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f5f5f5; color: #0a0a0a;">
    <div style="background-color: #0a0a0a; padding: 20px; text-align: center;">
      <h1 style="color: #c9a84c; margin: 0; font-family: serif; letter-spacing: 2px;">BARBERPRO</h1>
    </div>
    <div style="background-color: #ffffff; padding: 30px; border-radius: 0 0 4px 4px; border: 1px solid #e0e0e0;">
      ${content}
    </div>
    <div style="text-align: center; margin-top: 20px; color: #888; font-size: 12px;">
      &copy; ${new Date().getFullYear()} BarberPro. All rights reserved.
    </div>
  </div>
`;

export const sendWelcomeEmail = async (to: string, name: string) => {
  const content = `
    <h2>Welcome to BarberPro, ${name}!</h2>
    <p>We're thrilled to have you. Book your next fresh cut with ease using our platform.</p>
    <a href="${process.env.CLIENT_URL}" style="display: inline-block; background-color: #c9a84c; color: #0a0a0a; padding: 10px 20px; text-decoration: none; font-weight: bold; border-radius: 4px; margin-top: 15px;">Book Appointment</a>
  `;
  await transporter.sendMail({
    from: '"BarberPro" <noreply@barberpro.com>',
    to,
    subject: 'Welcome to BarberPro',
    html: getBaseTemplate(content),
  });
};

export const sendBookingConfirmationEmail = async (to: string, name: string, details: any) => {
  const content = `
    <h2>Booking Confirmed!</h2>
    <p>Hi ${name}, your appointment is confirmed.</p>
    <div style="background-color: #f9f9f9; padding: 15px; border-left: 4px solid #c9a84c; margin: 20px 0;">
      <p><strong>Service:</strong> ${details.serviceName}</p>
      <p><strong>Date:</strong> ${details.date}</p>
      <p><strong>Time:</strong> ${details.time}</p>
      <p><strong>Payment Method:</strong> ${details.paymentMethod}</p>
    </div>
    <p>We look forward to seeing you!</p>
  `;
  await transporter.sendMail({
    from: '"BarberPro" <noreply@barberpro.com>',
    to,
    subject: 'Appointment Confirmed',
    html: getBaseTemplate(content),
  });
};

export const sendBookingCancellationEmail = async (to: string, name: string, details: any) => {
  const content = `
    <h2>Booking Cancelled</h2>
    <p>Hi ${name}, your appointment has been cancelled as requested.</p>
    <div style="background-color: #f9f9f9; padding: 15px; border-left: 4px solid #0a0a0a; margin: 20px 0;">
      <p><strong>Service:</strong> ${details.serviceName}</p>
      <p><strong>Date:</strong> ${details.date}</p>
      <p><strong>Time:</strong> ${details.time}</p>
    </div>
  `;
  await transporter.sendMail({
    from: '"BarberPro" <noreply@barberpro.com>',
    to,
    subject: 'Appointment Cancelled',
    html: getBaseTemplate(content),
  });
};

export const sendPasswordResetEmail = async (to: string, name: string, resetToken: string) => {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password/${resetToken}`;
  const content = `
    <h2>Password Reset Request</h2>
    <p>Hi ${name}, you requested a password reset. Click the button below to set a new password.</p>
    <a href="${resetUrl}" style="display: inline-block; background-color: #0a0a0a; color: #ffffff; padding: 10px 20px; text-decoration: none; font-weight: bold; border-radius: 4px; margin-top: 15px;">Reset Password</a>
    <p style="margin-top: 20px; font-size: 12px; color: #666;">If you didn't request this, you can safely ignore this email.</p>
  `;
  await transporter.sendMail({
    from: '"BarberPro" <noreply@barberpro.com>',
    to,
    subject: 'Password Reset',
    html: getBaseTemplate(content),
  });
};

export const sendPaymentConfirmationEmail = async (to: string, name: string, amount: number, details: any) => {
  const content = `
    <h2>Payment Received</h2>
    <p>Hi ${name}, we have received your payment of $${amount.toFixed(2)}.</p>
    <div style="background-color: #f9f9f9; padding: 15px; border-left: 4px solid #c9a84c; margin: 20px 0;">
      <p><strong>Booking Details:</strong> ${details.serviceName} on ${details.date} at ${details.time}</p>
    </div>
    <p>Thank you for choosing BarberPro.</p>
  `;
  await transporter.sendMail({
    from: '"BarberPro" <noreply@barberpro.com>',
    to,
    subject: 'Payment Confirmation',
    html: getBaseTemplate(content),
  });
};
