import { Test, TestingModule } from '@nestjs/testing';
import { MailService } from './mail.service';
import * as nodemailer from 'nodemailer';

// Mock nodemailer
jest.mock('nodemailer');

describe('MailService', () => {
  let service: MailService;
  let mockTransporter: {
    sendMail: jest.Mock;
  };

  beforeEach(async () => {
    // Reset mocks
    jest.clearAllMocks();

    // Setup mock transporter
    mockTransporter = {
      sendMail: jest.fn().mockResolvedValue({
        messageId: 'test-message-id',
        accepted: ['test@example.com'],
        rejected: [],
        response: '250 OK',
      }),
    };

    // Mock createTransport to return our mock transporter
    (nodemailer.createTransport as jest.Mock).mockReturnValue(mockTransporter);

    // Mock createTestAccount for development mode
    (nodemailer.createTestAccount as jest.Mock).mockResolvedValue({
      user: 'test@ethereal.email',
      pass: 'test-password',
    });

    // Mock getTestMessageUrl
    (nodemailer.getTestMessageUrl as jest.Mock).mockReturnValue(
      'https://ethereal.email/message/test-id',
    );

    const module: TestingModule = await Test.createTestingModule({
      providers: [MailService],
    }).compile();

    service = module.get<MailService>(MailService);

    // Wait for transporter to be created
    await new Promise((resolve) => setTimeout(resolve, 100));
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('createTransporter', () => {
    it('should create transporter in development mode', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      const module: TestingModule = await Test.createTestingModule({
        providers: [MailService],
      }).compile();

      const testService = module.get<MailService>(MailService);

      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(nodemailer.createTestAccount).toHaveBeenCalled();
      expect(nodemailer.createTransport).toHaveBeenCalledWith(
        expect.objectContaining({
          host: 'smtp.ethereal.email',
          port: 587,
          secure: false,
        }),
      );

      process.env.NODE_ENV = originalEnv;
    });

    it('should create transporter in production mode', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'production';
      process.env.MAIL_HOST = 'smtp.gmail.com';
      process.env.MAIL_PORT = '465';
      process.env.MAIL_SECURE = 'true';
      process.env.MAIL_USER = 'user@gmail.com';
      process.env.MAIL_PASSWORD = 'password';

      const module: TestingModule = await Test.createTestingModule({
        providers: [MailService],
      }).compile();

      const testService = module.get<MailService>(MailService);

      await new Promise((resolve) => setTimeout(resolve, 100));

      expect(nodemailer.createTransport).toHaveBeenCalledWith(
        expect.objectContaining({
          host: 'smtp.gmail.com',
          port: 465,
          secure: true,
        }),
      );

      process.env.NODE_ENV = originalEnv;
      delete process.env.MAIL_HOST;
      delete process.env.MAIL_PORT;
      delete process.env.MAIL_SECURE;
      delete process.env.MAIL_USER;
      delete process.env.MAIL_PASSWORD;
    });
  });

  describe('sendVerificationEmail', () => {
    it('should send verification email with correct parameters', async () => {
      const to = 'user@example.com';
      const name = 'Test User';
      const token = 'verification-token-123';

      process.env.FRONTEND_URL = 'http://localhost:4200';
      process.env.MAIL_FROM = 'noreply@musapp.com';

      const result = await service.sendVerificationEmail(to, name, token);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          from: '"MusApp" <noreply@musapp.com>',
          to: 'user@example.com',
          subject: 'Verify Your Email - MusApp',
        }),
      );

      const callArgs = mockTransporter.sendMail.mock.calls[0][0];
      expect(callArgs.html).toContain('Welcome to MusApp, Test User!');
      expect(callArgs.html).toContain(
        'http://localhost:4200/verify-email?token=verification-token-123',
      );
      expect(result.messageId).toBe('test-message-id');

      delete process.env.FRONTEND_URL;
      delete process.env.MAIL_FROM;
    });

    it('should use default MAIL_FROM if not provided', async () => {
      delete process.env.MAIL_FROM;

      await service.sendVerificationEmail('user@test.com', 'User', 'token');

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          from: '"MusApp" <noreply@musapp.com>',
        }),
      );
    });

    it('should include verification link in email HTML', async () => {
      process.env.FRONTEND_URL = 'https://musapp.com';
      const token = 'abc123';

      await service.sendVerificationEmail('test@example.com', 'John', token);

      const callArgs = mockTransporter.sendMail.mock.calls[0][0];
      expect(callArgs.html).toContain(
        'https://musapp.com/verify-email?token=abc123',
      );
      expect(callArgs.html).toContain('Welcome to MusApp, John!');

      delete process.env.FRONTEND_URL;
    });

    it('should log preview URL in development mode', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

      await service.sendVerificationEmail('test@example.com', 'User', 'token');

      expect(nodemailer.getTestMessageUrl).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'Preview URL: %s',
        'https://ethereal.email/message/test-id',
      );

      consoleLogSpy.mockRestore();
      process.env.NODE_ENV = originalEnv;
    });
  });

  describe('sendPasswordResetEmail', () => {
    it('should send password reset email with correct parameters', async () => {
      const to = 'user@example.com';
      const name = 'Test User';
      const token = 'reset-token-456';

      process.env.FRONTEND_URL = 'http://localhost:4200';
      process.env.MAIL_FROM = 'noreply@musapp.com';

      const result = await service.sendPasswordResetEmail(to, name, token);

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          from: '"MusApp" <noreply@musapp.com>',
          to: 'user@example.com',
          subject: 'Reset Your Password - MusApp',
        }),
      );

      const callArgs = mockTransporter.sendMail.mock.calls[0][0];
      expect(callArgs.html).toContain('Password Reset Request');
      expect(callArgs.html).toContain('Hi Test User,');
      expect(callArgs.html).toContain(
        'http://localhost:4200/reset-password?token=reset-token-456',
      );
      expect(result.messageId).toBe('test-message-id');

      delete process.env.FRONTEND_URL;
      delete process.env.MAIL_FROM;
    });

    it('should use default MAIL_FROM if not provided', async () => {
      delete process.env.MAIL_FROM;

      await service.sendPasswordResetEmail('user@test.com', 'User', 'token');

      expect(mockTransporter.sendMail).toHaveBeenCalledWith(
        expect.objectContaining({
          from: '"MusApp" <noreply@musapp.com>',
        }),
      );
    });

    it('should include reset link in email HTML', async () => {
      process.env.FRONTEND_URL = 'https://musapp.com';
      const token = 'xyz789';

      await service.sendPasswordResetEmail('test@example.com', 'Jane', token);

      const callArgs = mockTransporter.sendMail.mock.calls[0][0];
      expect(callArgs.html).toContain(
        'https://musapp.com/reset-password?token=xyz789',
      );
      expect(callArgs.html).toContain('Hi Jane,');

      delete process.env.FRONTEND_URL;
    });

    it('should log preview URL in development mode', async () => {
      const originalEnv = process.env.NODE_ENV;
      process.env.NODE_ENV = 'development';

      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

      await service.sendPasswordResetEmail('test@example.com', 'User', 'token');

      expect(nodemailer.getTestMessageUrl).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith(
        'Preview URL: %s',
        'https://ethereal.email/message/test-id',
      );

      consoleLogSpy.mockRestore();
      process.env.NODE_ENV = originalEnv;
    });

    it('should handle sendMail errors', async () => {
      mockTransporter.sendMail.mockRejectedValueOnce(
        new Error('SMTP connection failed'),
      );

      await expect(
        service.sendPasswordResetEmail('test@example.com', 'User', 'token'),
      ).rejects.toThrow('SMTP connection failed');
    });
  });

  describe('Error Handling', () => {
    it('should handle sendMail errors in verification email', async () => {
      mockTransporter.sendMail.mockRejectedValueOnce(
        new Error('Network error'),
      );

      await expect(
        service.sendVerificationEmail('test@example.com', 'User', 'token'),
      ).rejects.toThrow('Network error');
    });
  });
});
