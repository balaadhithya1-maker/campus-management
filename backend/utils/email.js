import nodemailer from 'nodemailer';

export const sendEmail = async ({ to, subject, html }) => {
  const hasSMTP = 
    process.env.SMTP_HOST && 
    process.env.SMTP_USER && 
    process.env.SMTP_PASS;

  if (!hasSMTP) {
    console.log('\n==================================================');
    console.log(`[SMTP MOCK] Email would have been sent to: ${to}`);
    console.log(`[SMTP MOCK] Subject: ${subject}`);
    console.log(`[SMTP MOCK] Content:\n${html.replace(/<[^>]*>/g, '')}`);
    console.log('==================================================\n');
    return { mock: true, message: 'Email output logged to backend terminal' };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '2525'),
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    const info = await transporter.sendMail({
      from: '"Campus Event Manager" <no-reply@campus-events.edu>',
      to,
      subject,
      html
    });

    console.log(`Email sent successfully: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error('Email transmission failed:', error);
    // Don't crash, just log and proceed
    return { error: true, message: error.message };
  }
};
