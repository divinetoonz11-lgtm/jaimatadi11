import 'dotenv/config';
import nodemailer from 'nodemailer';
import logger from './logger.js';

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT),
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const emailTemplates = {
  verificationEmail: (fullName, verificationLink) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .header h1 { margin: 0; font-size: 28px; }
        .content { background-color: white; padding: 30px; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; background-color: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
        .button:hover { background-color: #764ba2; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; border-top: 1px solid #eee; margin-top: 20px; }
        .link-text { color: #667eea; word-break: break-all; font-size: 12px; }
        .warning { background-color: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Next Era Group</h1>
          <p>Email Verification</p>
        </div>
        <div class="content">
          <h2>Welcome to Next Era Group, ${fullName}!</h2>
          <p>Thank you for registering with us. To complete your registration and activate your account, please verify your email address.</p>
          
          <center>
            <a href="${verificationLink}" class="button">Verify Email Address</a>
          </center>
          
          <p>Or copy and paste this link in your browser:</p>
          <p class="link-text">${verificationLink}</p>
          
          <div class="warning">
            <strong>⏰ Important:</strong> This verification link will expire in 24 hours. Please verify your email as soon as possible.
          </div>
          
          <p>If you did not create this account, please ignore this email or contact our support team immediately.</p>
          
          <p>Best regards,<br><strong>Next Era Group Team</strong></p>
        </div>
        <div class="footer">
          <p>© 2024 Next Era Group Pvt Ltd. All rights reserved.</p>
          <p>This is an automated email. Please do not reply to this message.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  resetPasswordEmail: (fullName, resetLink) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .header h1 { margin: 0; font-size: 28px; }
        .content { background-color: white; padding: 30px; border-radius: 0 0 8px 8px; }
        .button { display: inline-block; background-color: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; font-weight: bold; }
        .button:hover { background-color: #764ba2; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; border-top: 1px solid #eee; margin-top: 20px; }
        .link-text { color: #667eea; word-break: break-all; font-size: 12px; }
        .warning { background-color: #f8d7da; border-left: 4px solid #dc3545; padding: 15px; margin: 20px 0; border-radius: 4px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Next Era Group</h1>
          <p>Password Reset Request</p>
        </div>
        <div class="content">
          <h2>Password Reset Request</h2>
          <p>Hi ${fullName},</p>
          <p>We received a request to reset your password. If you made this request, click the button below to proceed:</p>
          
          <center>
            <a href="${resetLink}" class="button">Reset Password</a>
          </center>
          
          <p>Or copy and paste this link in your browser:</p>
          <p class="link-text">${resetLink}</p>
          
          <div class="warning">
            <strong>⏰ Important:</strong> This reset link will expire in 1 hour. Please reset your password as soon as possible.
          </div>
          
          <p>If you did not request a password reset, please ignore this email and your password will remain unchanged. If you believe your account has been compromised, please contact our support team immediately.</p>
          
          <p>Best regards,<br><strong>Next Era Group Team</strong></p>
        </div>
        <div class="footer">
          <p>© 2024 Next Era Group Pvt Ltd. All rights reserved.</p>
          <p>This is an automated email. Please do not reply to this message.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  loginNotificationEmail: (fullName, loginTime, ipAddress, device) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .header h1 { margin: 0; font-size: 28px; }
        .content { background-color: white; padding: 30px; border-radius: 0 0 8px 8px; }
        .info-box { background-color: #f0f4ff; border-left: 4px solid #667eea; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e0e0e0; }
        .info-row:last-child { border-bottom: none; }
        .label { font-weight: bold; color: #667eea; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; border-top: 1px solid #eee; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Next Era Group</h1>
          <p>Login Notification</p>
        </div>
        <div class="content">
          <h2>New Login Detected</h2>
          <p>Hi ${fullName},</p>
          <p>We detected a new login to your Next Era Group account. Here are the details:</p>
          
          <div class="info-box">
            <div class="info-row">
              <span class="label">Login Time:</span>
              <span>${loginTime}</span>
            </div>
            <div class="info-row">
              <span class="label">IP Address:</span>
              <span>${ipAddress}</span>
            </div>
            <div class="info-row">
              <span class="label">Device:</span>
              <span>${device}</span>
            </div>
          </div>
          
          <p>If this login was not made by you, please change your password immediately and contact our support team.</p>
          
          <p>Best regards,<br><strong>Next Era Group Team</strong></p>
        </div>
        <div class="footer">
          <p>© 2024 Next Era Group Pvt Ltd. All rights reserved.</p>
          <p>This is an automated email. Please do not reply to this message.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  transactionNotificationEmail: (fullName, transactionType, amount, transactionId, status, date) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .header h1 { margin: 0; font-size: 28px; }
        .content { background-color: white; padding: 30px; border-radius: 0 0 8px 8px; }
        .transaction-box { background-color: #f0f4ff; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 4px; }
        .amount { font-size: 24px; font-weight: bold; color: #667eea; margin: 10px 0; }
        .status { display: inline-block; padding: 5px 15px; border-radius: 20px; font-weight: bold; }
        .status.success { background-color: #d4edda; color: #155724; }
        .status.pending { background-color: #fff3cd; color: #856404; }
        .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e0e0e0; }
        .info-row:last-child { border-bottom: none; }
        .label { font-weight: bold; color: #667eea; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; border-top: 1px solid #eee; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Next Era Group</h1>
          <p>Transaction Notification</p>
        </div>
        <div class="content">
          <h2>Transaction Confirmation</h2>
          <p>Hi ${fullName},</p>
          <p>Your transaction has been processed. Here are the details:</p>
          
          <div class="transaction-box">
            <div class="info-row">
              <span class="label">Transaction Type:</span>
              <span>${transactionType}</span>
            </div>
            <div class="amount">${amount}</div>
            <div class="info-row">
              <span class="label">Transaction ID:</span>
              <span>${transactionId}</span>
            </div>
            <div class="info-row">
              <span class="label">Status:</span>
              <span class="status ${status.toLowerCase()}">${status}</span>
            </div>
            <div class="info-row">
              <span class="label">Date & Time:</span>
              <span>${date}</span>
            </div>
          </div>
          
          <p>If you have any questions about this transaction, please contact our support team.</p>
          
          <p>Best regards,<br><strong>Next Era Group Team</strong></p>
        </div>
        <div class="footer">
          <p>© 2024 Next Era Group Pvt Ltd. All rights reserved.</p>
          <p>This is an automated email. Please do not reply to this message.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  propertyBookingEmail: (fullName, propertyName, bookingDate, bookingId, status) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .header h1 { margin: 0; font-size: 28px; }
        .content { background-color: white; padding: 30px; border-radius: 0 0 8px 8px; }
        .booking-box { background-color: #f0f4ff; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 4px; }
        .status { display: inline-block; padding: 5px 15px; border-radius: 20px; font-weight: bold; }
        .status.confirmed { background-color: #d4edda; color: #155724; }
        .status.pending { background-color: #fff3cd; color: #856404; }
        .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e0e0e0; }
        .info-row:last-child { border-bottom: none; }
        .label { font-weight: bold; color: #667eea; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; border-top: 1px solid #eee; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Next Era Group</h1>
          <p>Property Booking Confirmation</p>
        </div>
        <div class="content">
          <h2>Booking Confirmation</h2>
          <p>Hi ${fullName},</p>
          <p>Your property booking has been received. Here are the details:</p>
          
          <div class="booking-box">
            <div class="info-row">
              <span class="label">Property Name:</span>
              <span>${propertyName}</span>
            </div>
            <div class="info-row">
              <span class="label">Booking Date:</span>
              <span>${bookingDate}</span>
            </div>
            <div class="info-row">
              <span class="label">Booking ID:</span>
              <span>${bookingId}</span>
            </div>
            <div class="info-row">
              <span class="label">Status:</span>
              <span class="status ${status.toLowerCase()}">${status}</span>
            </div>
          </div>
          
          <p>Our team will review your booking and contact you shortly with further details. If you have any questions, please don't hesitate to reach out.</p>
          
          <p>Best regards,<br><strong>Next Era Group Team</strong></p>
        </div>
        <div class="footer">
          <p>© 2024 Next Era Group Pvt Ltd. All rights reserved.</p>
          <p>This is an automated email. Please do not reply to this message.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  supportTicketEmail: (fullName, ticketId, subject, priority, status) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .header h1 { margin: 0; font-size: 28px; }
        .content { background-color: white; padding: 30px; border-radius: 0 0 8px 8px; }
        .ticket-box { background-color: #f0f4ff; border-left: 4px solid #667eea; padding: 20px; margin: 20px 0; border-radius: 4px; }
        .priority { display: inline-block; padding: 5px 15px; border-radius: 20px; font-weight: bold; }
        .priority.high { background-color: #f8d7da; color: #721c24; }
        .priority.medium { background-color: #fff3cd; color: #856404; }
        .priority.low { background-color: #d4edda; color: #155724; }
        .status { display: inline-block; padding: 5px 15px; border-radius: 20px; font-weight: bold; }
        .status.open { background-color: #d4edda; color: #155724; }
        .status.in-progress { background-color: #fff3cd; color: #856404; }
        .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e0e0e0; }
        .info-row:last-child { border-bottom: none; }
        .label { font-weight: bold; color: #667eea; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; border-top: 1px solid #eee; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Next Era Group</h1>
          <p>Support Ticket Created</p>
        </div>
        <div class="content">
          <h2>Support Ticket Confirmation</h2>
          <p>Hi ${fullName},</p>
          <p>Your support ticket has been created successfully. Our team will review it and get back to you shortly.</p>
          
          <div class="ticket-box">
            <div class="info-row">
              <span class="label">Ticket ID:</span>
              <span>${ticketId}</span>
            </div>
            <div class="info-row">
              <span class="label">Subject:</span>
              <span>${subject}</span>
            </div>
            <div class="info-row">
              <span class="label">Priority:</span>
              <span class="priority ${priority.toLowerCase()}">${priority}</span>
            </div>
            <div class="info-row">
              <span class="label">Status:</span>
              <span class="status ${status.toLowerCase()}">${status}</span>
            </div>
          </div>
          
          <p>You can track your ticket status using the Ticket ID above. We appreciate your patience and will resolve your issue as quickly as possible.</p>
          
          <p>Best regards,<br><strong>Next Era Group Support Team</strong></p>
        </div>
        <div class="footer">
          <p>© 2024 Next Era Group Pvt Ltd. All rights reserved.</p>
          <p>This is an automated email. Please do not reply to this message.</p>
        </div>
      </div>
    </body>
    </html>
  `,

  incomeNotificationEmail: (fullName, incomeAmount, incomeType, date, totalIncome) => `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; background-color: #f9f9f9; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 8px 8px 0 0; }
        .header h1 { margin: 0; font-size: 28px; }
        .content { background-color: white; padding: 30px; border-radius: 0 0 8px 8px; }
        .income-box { background-color: #d4edda; border-left: 4px solid #28a745; padding: 20px; margin: 20px 0; border-radius: 4px; }
        .amount { font-size: 28px; font-weight: bold; color: #28a745; margin: 10px 0; }
        .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #e0e0e0; }
        .info-row:last-child { border-bottom: none; }
        .label { font-weight: bold; color: #667eea; }
        .footer { text-align: center; padding: 20px; color: #666; font-size: 12px; border-top: 1px solid #eee; margin-top: 20px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Next Era Group</h1>
          <p>Income Notification</p>
        </div>
        <div class="content">
          <h2>Income Credited</h2>
          <p>Hi ${fullName},</p>
          <p>Great news! Income has been credited to your account. Here are the details:</p>
          
          <div class="income-box">
            <div class="amount">${incomeAmount}</div>
            <div class="info-row">
              <span class="label">Income Type:</span>
              <span>${incomeType}</span>
            </div>
            <div class="info-row">
              <span class="label">Date:</span>
              <span>${date}</span>
            </div>
            <div class="info-row">
              <span class="label">Total Income:</span>
              <span>${totalIncome}</span>
            </div>
          </div>
          
          <p>You can view detailed income reports in your dashboard. If you have any questions, please contact our support team.</p>
          
          <p>Best regards,<br><strong>Next Era Group Team</strong></p>
        </div>
        <div class="footer">
          <p>© 2024 Next Era Group Pvt Ltd. All rights reserved.</p>
          <p>This is an automated email. Please do not reply to this message.</p>
        </div>
      </div>
    </body>
    </html>
  `,
};

const sendEmail = async (to, subject, htmlContent) => {
  try {
    const mailOptions = {
      from: `Next Era Group <${process.env.SMTP_USER}>`,
      to,
      subject,
      html: htmlContent,
    };

    await transporter.sendMail(mailOptions);
    logger.info(`Email sent successfully to ${to}`);
    return { success: true, message: 'Email sent successfully' };
  } catch (error) {
    logger.error(`Error sending email to ${to}:`, error.message);
    throw new Error(`Failed to send email: ${error.message}`);
  }
};

const sendVerificationEmail = async (email, fullName, verificationLink) => {
  const htmlContent = emailTemplates.verificationEmail(fullName, verificationLink);
  return sendEmail(email, 'Email Verification - Next Era Group', htmlContent);
};

const sendResetPasswordEmail = async (email, fullName, resetLink) => {
  const htmlContent = emailTemplates.resetPasswordEmail(fullName, resetLink);
  return sendEmail(email, 'Password Reset - Next Era Group', htmlContent);
};

const sendLoginNotificationEmail = async (email, fullName, loginTime, ipAddress, device) => {
  const htmlContent = emailTemplates.loginNotificationEmail(fullName, loginTime, ipAddress, device);
  return sendEmail(email, 'Login Notification - Next Era Group', htmlContent);
};

const sendTransactionNotificationEmail = async (email, fullName, transactionType, amount, transactionId, status, date) => {
  const htmlContent = emailTemplates.transactionNotificationEmail(fullName, transactionType, amount, transactionId, status, date);
  return sendEmail(email, 'Transaction Confirmation - Next Era Group', htmlContent);
};

const sendPropertyBookingEmail = async (email, fullName, propertyName, bookingDate, bookingId, status) => {
  const htmlContent = emailTemplates.propertyBookingEmail(fullName, propertyName, bookingDate, bookingId, status);
  return sendEmail(email, 'Property Booking Confirmation - Next Era Group', htmlContent);
};

const sendSupportTicketEmail = async (email, fullName, ticketId, subject, priority, status) => {
  const htmlContent = emailTemplates.supportTicketEmail(fullName, ticketId, subject, priority, status);
  return sendEmail(email, 'Support Ticket Created - Next Era Group', htmlContent);
};

const sendIncomeNotificationEmail = async (email, fullName, incomeAmount, incomeType, date, totalIncome) => {
  const htmlContent = emailTemplates.incomeNotificationEmail(fullName, incomeAmount, incomeType, date, totalIncome);
  return sendEmail(email, 'Income Credited - Next Era Group', htmlContent);
};

export {
  sendEmail,
  sendVerificationEmail,
  sendResetPasswordEmail,
  sendLoginNotificationEmail,
  sendTransactionNotificationEmail,
  sendPropertyBookingEmail,
  sendSupportTicketEmail,
  sendIncomeNotificationEmail,
};