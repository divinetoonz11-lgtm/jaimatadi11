import nodemailer from "nodemailer";

export const sendEmail = async ({ to, subject, html }) => {
  try {
    console.log("📩 Sending email to:", to);

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT),

      // 🔥 Hostinger config
      secure: true, // port 465 के लिए

      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },

      // 🔥 IMPORTANT (Hostinger fix)
      tls: {
        rejectUnauthorized: false,
      },
    });

    const mailOptions = {
      from: `"Next Erra Group Pvt Ltd" <${process.env.EMAIL_USER}>`,
      to: to,
      subject: subject,
      html: html,
    };

    const info = await transporter.sendMail(mailOptions);

    console.log("✅ Email sent:", info.messageId);

    return {
      success: true,
      messageId: info.messageId,
    };

  } catch (error) {
    console.error("❌ Email error:", error.message);

    return {
      success: false,
      error: error.message,
    };
  }
};