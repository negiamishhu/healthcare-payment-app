import nodemailer from 'nodemailer';

// For development/testing, we'll use Ethereal Email (fake SMTP)
// In production, replace with your actual SMTP settings
const createTransporter = async () => {
  // Create a test account for development
  const testAccount = await nodemailer.createTestAccount();
  
  return nodemailer.createTransport({
    host: 'smtp.ethereal.email',
    port: 587,
    secure: false,
    auth: {
      user: testAccount.user,
      pass: testAccount.pass
    }
  });
};

export interface EmailResult {
  success: boolean;
  messageId?: string;
  error?: string;
}

export async function sendEmail(
  to: string,
  subject: string,
  html: string,
  text?: string
): Promise<EmailResult> {
  try {
    const transporter = await createTransporter();
    
    const mailOptions = {
      from: process.env.FROM_EMAIL || 'noreply@healthcare-payments.com',
      to,
      subject,
      html,
      text
    };

    const result = await transporter.sendMail(mailOptions);
    
    console.log('Email sent successfully:', result.messageId);
    console.log('Preview URL:', nodemailer.getTestMessageUrl(result));
    
    return {
      success: true,
      messageId: result.messageId
    };
  } catch (error: unknown) {
    console.error('Email sending error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

// For development: create a test account and log credentials
export async function createTestAccount() {
  try {
    const account = await nodemailer.createTestAccount();
    console.log('Ethereal account created:', account);
    return account;
  } catch (error) {
    console.error('Failed to create test account:', error);
    return null;
  }
}
