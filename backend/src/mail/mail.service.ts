import { Injectable } from '@nestjs/common';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private transporter: nodemailer.Transporter;

  constructor() {
    // For development, use Ethereal (fake SMTP service)
    // In production, replace with real SMTP credentials
    this.createTransporter();
  }

  private async createTransporter() {
    // Create test account for development
    if (process.env.NODE_ENV === 'development') {
      const testAccount = await nodemailer.createTestAccount();
      this.transporter = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
    } else {
      // Production SMTP configuration
      this.transporter = nodemailer.createTransport({
        host: process.env.MAIL_HOST,
        port: parseInt(process.env.MAIL_PORT || '587', 10),
        secure: process.env.MAIL_SECURE === 'true',
        auth: {
          user: process.env.MAIL_USER,
          pass: process.env.MAIL_PASSWORD,
        },
      });
    }
  }

  async sendVerificationEmail(to: string, name: string, token: string): Promise<nodemailer.SentMessageInfo> {
    const verificationUrl = `${process.env.FRONTEND_URL}/verify-email?token=${token}`;

    const info: nodemailer.SentMessageInfo = await this.transporter.sendMail({
      from: `"MusApp" <${process.env.MAIL_FROM || 'noreply@musapp.com'}>`,
      to,
      subject: 'Verify Your Email - MusApp',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Welcome to MusApp, ${name}!</h2>
          <p>Thank you for registering. Please verify your email address to complete your registration.</p>
          <div style="margin: 30px 0;">
            <a href="${verificationUrl}" 
               style="background-color: #4CAF50; color: white; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              Verify Email Address
            </a>
          </div>
          <p style="color: #666; font-size: 14px;">
            Or copy and paste this link into your browser:<br>
            <a href="${verificationUrl}">${verificationUrl}</a>
          </p>
          <p style="color: #666; font-size: 12px; margin-top: 30px;">
            If you didn't create an account, please ignore this email.
          </p>
        </div>
      `,
    });

    // Log preview URL for development (Ethereal)
    if (process.env.NODE_ENV === 'development') {
      console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    }

    return info;
  }

  async sendPasswordResetEmail(
    to: string,
    name: string,
    token: string,
  ): Promise<nodemailer.SentMessageInfo> {
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    const info: nodemailer.SentMessageInfo = await this.transporter.sendMail({
      from: `"MusApp" <${process.env.MAIL_FROM || 'noreply@musapp.com'}>`,
      to,
      subject: 'Reset Your Password - MusApp',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">Password Reset Request</h2>
          <p>Hi ${name},</p>
          <p>You requested to reset your password. Click the button below to proceed:</p>
          <div style="margin: 30px 0;">
            <a href="${resetUrl}" 
               style="background-color: #2196F3; color: white; padding: 12px 30px; 
                      text-decoration: none; border-radius: 5px; display: inline-block;">
              Reset Password
            </a>
          </div>
          <p style="color: #666; font-size: 14px;">
            Or copy and paste this link into your browser:<br>
            <a href="${resetUrl}">${resetUrl}</a>
          </p>
          <p style="color: #666; font-size: 12px; margin-top: 30px;">
            If you didn't request this, please ignore this email. Your password will remain unchanged.
          </p>
        </div>
      `,
    });

    if (process.env.NODE_ENV === 'development') {
      console.log('Preview URL: %s', nodemailer.getTestMessageUrl(info));
    }

    return info;
  }
}
