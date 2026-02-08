import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from './auth.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, BadRequestException, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { User } from '../users/user.entity';
import { MailService } from '../mail/mail.service';
import { UsersService } from '../users/users.service';

// Mock bcrypt
jest.mock('bcrypt');
jest.mock('uuid', () => ({ v4: () => 'mock-uuid-token' }));

describe('AuthService', () => {
  let service: AuthService;
  let usersRepository: Repository<User>;
  let jwtService: JwtService;
  let mailService: MailService;
  let usersService: UsersService;

  const mockUser: User = {
    id: '1',
    email: 'test@example.com',
    name: 'Test User',
    password: 'hashedPassword123',
    isVerified: true,
    verificationToken: null,
    refreshToken: null,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    infos: [],
    languages: [],
  };

  const mockUnverifiedUser: User = {
    ...mockUser,
    id: '2',
    email: 'unverified@example.com',
    isVerified: false,
    verificationToken: 'verification-token-123',
  };

  const mockUsersRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
  };

  const mockJwtService = {
    signAsync: jest.fn(),
  };

  const mockMailService = {
    sendVerificationEmail: jest.fn(),
  };

  const mockUsersService = {
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUsersRepository,
        },
        {
          provide: JwtService,
          useValue: mockJwtService,
        },
        {
          provide: MailService,
          useValue: mockMailService,
        },
        {
          provide: UsersService,
          useValue: mockUsersService,
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersRepository = module.get<Repository<User>>(getRepositoryToken(User));
    jwtService = module.get<JwtService>(JwtService);
    mailService = module.get<MailService>(MailService);
    usersService = module.get<UsersService>(UsersService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('register', () => {
    const registerDto = {
      email: 'newuser@example.com',
      name: 'New User',
      password: 'Password123!',
    };

    it('should successfully register a new user', async () => {
      mockUsersRepository.findOne.mockResolvedValue(null);
      mockUsersRepository.create.mockReturnValue(mockUnverifiedUser);
      mockUsersRepository.save.mockResolvedValue(mockUnverifiedUser);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword123');
      mockMailService.sendVerificationEmail.mockResolvedValue(true);

      const result = await service.register(registerDto);

      expect(result).toEqual({
        message: 'Registration successful! Please check your email to verify your account.',
      });
      expect(mockUsersRepository.findOne).toHaveBeenCalledWith({
        where: { email: registerDto.email },
      });
      expect(bcrypt.hash).toHaveBeenCalledWith(registerDto.password, 10);
      expect(mockUsersRepository.create).toHaveBeenCalled();
      expect(mockUsersRepository.save).toHaveBeenCalled();
      expect(mockMailService.sendVerificationEmail).toHaveBeenCalledWith(
        registerDto.email,
        registerDto.name,
        'mock-uuid-token',
      );
    });

    it('should throw ConflictException if email already exists', async () => {
      mockUsersRepository.findOne.mockResolvedValue(mockUser);

      await expect(service.register(registerDto)).rejects.toThrow(
        ConflictException,
      );
      await expect(service.register(registerDto)).rejects.toThrow(
        'Email already registered',
      );
    });

    it('should not fail registration if email sending fails', async () => {
      mockUsersRepository.findOne.mockResolvedValue(null);
      mockUsersRepository.create.mockReturnValue(mockUnverifiedUser);
      mockUsersRepository.save.mockResolvedValue(mockUnverifiedUser);
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashedPassword123');
      mockMailService.sendVerificationEmail.mockRejectedValue(
        new Error('Email service error'),
      );

      const result = await service.register(registerDto);

      expect(result).toEqual({
        message: 'Registration successful! Please check your email to verify your account.',
      });
    });
  });

  describe('verifyEmail', () => {
    it('should verify email with valid token', async () => {
      mockUsersRepository.findOne.mockResolvedValue(mockUnverifiedUser);
      mockUsersRepository.save.mockResolvedValue({
        ...mockUnverifiedUser,
        isVerified: true,
        verificationToken: null,
      });

      const result = await service.verifyEmail('verification-token-123');

      expect(result).toEqual({
        message: 'Email verified successfully! You can now log in.',
      });
      expect(mockUsersRepository.save).toHaveBeenCalledWith(
        expect.objectContaining({
          isVerified: true,
          verificationToken: null,
        }),
      );
    });

    it('should throw BadRequestException for invalid token', async () => {
      mockUsersRepository.findOne.mockResolvedValue(null);

      await expect(service.verifyEmail('invalid-token')).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.verifyEmail('invalid-token')).rejects.toThrow(
        'Invalid or expired verification token',
      );
    });

    it('should throw BadRequestException if already verified', async () => {
      mockUsersRepository.findOne.mockResolvedValue(mockUser);

      await expect(service.verifyEmail('some-token')).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.verifyEmail('some-token')).rejects.toThrow(
        'Email already verified',
      );
    });
  });

  describe('resendVerification', () => {
    it('should resend verification email', async () => {
      const unverified: User = {
        id: '2',
        email: 'unverified@example.com',
        name: 'Test User',
        password: 'hashedPassword123',
        isVerified: false,
        verificationToken: 'verification-token-123',
        refreshToken: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        infos: [],
        languages: [],
      };
      
      mockUsersRepository.findOne.mockResolvedValue(unverified);
      mockUsersRepository.save.mockResolvedValue(unverified);
      mockMailService.sendVerificationEmail.mockResolvedValue(true);

      const result = await service.resendVerification('unverified@example.com');

      expect(result).toEqual({
        message: 'Verification email sent successfully!',
      });
      expect(mockMailService.sendVerificationEmail).toHaveBeenCalled();
    });

    it('should throw BadRequestException if user not found', async () => {
      mockUsersRepository.findOne.mockResolvedValue(null);

      await expect(service.resendVerification('nonexistent@example.com')).rejects.toThrow(
        BadRequestException,
      );
    });

    it('should throw BadRequestException if already verified', async () => {
      mockUsersRepository.findOne.mockResolvedValue(mockUser);

      await expect(service.resendVerification('test@example.com')).rejects.toThrow(
        BadRequestException,
      );
      await expect(service.resendVerification('test@example.com')).rejects.toThrow(
        'Email already verified',
      );
    });
  });

  describe('validateUser', () => {
    it('should return user for valid credentials', async () => {
      mockUsersRepository.findOne.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);

      const result = await service.validateUser('test@example.com', 'Password123!');

      expect(result).toEqual(mockUser);
      expect(bcrypt.compare).toHaveBeenCalledWith('Password123!', mockUser.password);
    });

    it('should return null if user not found', async () => {
      mockUsersRepository.findOne.mockResolvedValue(null);

      const result = await service.validateUser('nonexistent@example.com', 'password');

      expect(result).toBeNull();
    });

    it('should throw UnauthorizedException if email not verified', async () => {
      // Create a fresh unverified user for this test
      const unverified: User = {
        id: '2',
        email: 'unverified@example.com',
        name: 'Test User',
        password: 'hashedPassword123',
        isVerified: false,
        verificationToken: 'verification-token-123',
        refreshToken: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        infos: [],
        languages: [],
      };
      
      mockUsersRepository.findOne.mockResolvedValue(unverified);

      await expect(
        service.validateUser('unverified@example.com', 'password'),
      ).rejects.toThrow(UnauthorizedException);
      
      // Clear and recreate for second test
      mockUsersRepository.findOne.mockClear();
      const unverified2: User = {
        id: '2',
        email: 'unverified@example.com',
        name: 'Test User',
        password: 'hashedPassword123',
        isVerified: false,
        verificationToken: 'verification-token-123',
        refreshToken: null,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
        infos: [],
        languages: [],
      };
      mockUsersRepository.findOne.mockResolvedValue(unverified2);
      
      await expect(
        service.validateUser('unverified@example.com', 'password'),
      ).rejects.toThrow('Please verify your email before logging in');
    });

    it('should return null for invalid password', async () => {
      mockUsersRepository.findOne.mockResolvedValue(mockUser);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      const result = await service.validateUser('test@example.com', 'wrongpassword');

      expect(result).toBeNull();
    });
  });

  describe('login', () => {
    it('should return tokens and user data', async () => {
      mockJwtService.signAsync
        .mockResolvedValueOnce('access-token')
        .mockResolvedValueOnce('refresh-token');
      (bcrypt.hash as jest.Mock).mockResolvedValue('hashed-refresh-token');
      mockUsersRepository.update.mockResolvedValue({});

      const result = await service.login(mockUser);

      expect(result).toEqual({
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: {
          id: mockUser.id,
          email: mockUser.email,
          name: mockUser.name,
          isVerified: mockUser.isVerified,
        },
      });
      expect(mockJwtService.signAsync).toHaveBeenCalledTimes(2);
    });
  });

  describe('refreshTokens', () => {
    const hashedRefreshToken = 'hashed-refresh-token';

    it('should refresh tokens with valid refresh token', async () => {
      const userWithRefreshToken = { ...mockUser, refreshToken: hashedRefreshToken };
      mockUsersRepository.findOne.mockResolvedValue(userWithRefreshToken);
      (bcrypt.compare as jest.Mock).mockResolvedValue(true);
      (bcrypt.hash as jest.Mock).mockResolvedValue('new-hashed-refresh');
      mockJwtService.signAsync
        .mockResolvedValueOnce('new-access-token')
        .mockResolvedValueOnce('new-refresh-token');
      mockUsersRepository.update.mockResolvedValue({});

      const result = await service.refreshTokens(mockUser.id, 'valid-refresh-token');

      expect(result).toEqual({
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      });
    });

    it('should throw ForbiddenException if user not found', async () => {
      mockUsersRepository.findOne.mockResolvedValue(null);

      await expect(service.refreshTokens('invalid-id', 'token')).rejects.toThrow(
        ForbiddenException,
      );
    });

    it('should throw ForbiddenException if refresh token does not match', async () => {
      const userWithRefreshToken = { ...mockUser, refreshToken: hashedRefreshToken };
      mockUsersRepository.findOne.mockResolvedValue(userWithRefreshToken);
      (bcrypt.compare as jest.Mock).mockResolvedValue(false);

      await expect(
        service.refreshTokens(mockUser.id, 'invalid-refresh-token'),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe('logout', () => {
    it('should clear refresh token', async () => {
      mockUsersRepository.update.mockResolvedValue({});

      const result = await service.logout(mockUser.id);

      expect(result).toEqual({ message: 'Logged out successfully' });
      expect(mockUsersRepository.update).toHaveBeenCalledWith(
        { id: mockUser.id },
        { refreshToken: null },
      );
    });
  });

  describe('updateProfile', () => {
    it('should update user profile', async () => {
      const updateData = { name: 'Updated Name' };
      const updatedUser = { ...mockUser, name: 'Updated Name' };
      mockUsersService.update.mockResolvedValue(updatedUser);

      const result = await service.updateProfile(mockUser.id, updateData);

      expect(result).toEqual({
        message: 'Profile updated successfully',
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          name: updatedUser.name,
          isVerified: updatedUser.isVerified,
        },
      });
      expect(mockUsersService.update).toHaveBeenCalledWith(mockUser.id, updateData);
    });
  });

  describe('deleteAccount', () => {
    it('should delete user account', async () => {
      mockUsersService.remove.mockResolvedValue(undefined);

      const result = await service.deleteAccount(mockUser.id);

      expect(result).toEqual({ message: 'Account deleted successfully' });
      expect(mockUsersService.remove).toHaveBeenCalledWith(mockUser.id);
    });
  });
});
