import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { UnauthorizedException } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  const mockUser = {
    id: '1',
    email: 'test@example.com',
    name: 'Test User',
    password: 'hashedPassword',
    isVerified: true,
    verificationToken: null,
    refreshToken: null,
    isActive: true,
    createdAt: new Date(),
    updatedAt: new Date(),
    infos: [],
    languages: [],
  };

  const mockAuthService = {
    register: jest.fn(),
    verifyEmail: jest.fn(),
    resendVerification: jest.fn(),
    validateUser: jest.fn(),
    login: jest.fn(),
    refreshTokens: jest.fn(),
    logout: jest.fn(),
    updateProfile: jest.fn(),
    deleteAccount: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: mockAuthService,
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);

    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('register', () => {
    it('should register a new user', async () => {
      const registerDto: RegisterDto = {
        email: 'newuser@example.com',
        name: 'New User',
        password: 'Password123!',
      };

      const expectedResult = {
        message: 'Registration successful! Please check your email to verify your account.',
      };

      mockAuthService.register.mockResolvedValue(expectedResult);

      const result = await controller.register(registerDto);

      expect(result).toEqual(expectedResult);
      expect(authService.register).toHaveBeenCalledWith(registerDto);
    });
  });

  describe('verifyEmail', () => {
    it('should verify email with valid token', async () => {
      const token = 'valid-token-123';
      const expectedResult = {
        message: 'Email verified successfully! You can now log in.',
      };

      mockAuthService.verifyEmail.mockResolvedValue(expectedResult);

      const result = await controller.verifyEmail(token);

      expect(result).toEqual(expectedResult);
      expect(authService.verifyEmail).toHaveBeenCalledWith(token);
    });
  });

  describe('resendVerification', () => {
    it('should resend verification email', async () => {
      const email = 'test@example.com';
      const expectedResult = {
        message: 'Verification email sent successfully!',
      };

      mockAuthService.resendVerification.mockResolvedValue(expectedResult);

      const result = await controller.resendVerification(email);

      expect(result).toEqual(expectedResult);
      expect(authService.resendVerification).toHaveBeenCalledWith(email);
    });
  });

  describe('login', () => {
    const loginDto: LoginDto = {
      email: 'test@example.com',
      password: 'Password123!',
    };

    it('should login user with valid credentials', async () => {
      const expectedResult = {
        accessToken: 'access-token',
        refreshToken: 'refresh-token',
        user: {
          id: mockUser.id,
          email: mockUser.email,
          name: mockUser.name,
          isVerified: mockUser.isVerified,
        },
      };

      mockAuthService.validateUser.mockResolvedValue(mockUser);
      mockAuthService.login.mockResolvedValue(expectedResult);

      const result = await controller.login(loginDto);

      expect(result).toEqual(expectedResult);
      expect(authService.validateUser).toHaveBeenCalledWith(
        loginDto.email,
        loginDto.password,
      );
      expect(authService.login).toHaveBeenCalledWith(mockUser);
    });

    it('should throw UnauthorizedException for invalid credentials', async () => {
      mockAuthService.validateUser.mockResolvedValue(null);

      await expect(controller.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(controller.login(loginDto)).rejects.toThrow(
        'Invalid credentials',
      );
      expect(authService.login).not.toHaveBeenCalled();
    });

    it('should throw UnauthorizedException if email not verified', async () => {
      mockAuthService.validateUser.mockRejectedValue(
        new UnauthorizedException('Please verify your email before logging in'),
      );

      await expect(controller.login(loginDto)).rejects.toThrow(
        UnauthorizedException,
      );
      expect(authService.login).not.toHaveBeenCalled();
    });
  });

  describe('refreshTokens', () => {
    it('should refresh tokens with valid refresh token', async () => {
      const mockRequest = {
        user: { userId: '1', email: 'test@example.com' },
        headers: { authorization: 'Bearer valid-refresh-token' },
      } as any;

      const expectedResult = {
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      };

      mockAuthService.refreshTokens.mockResolvedValue(expectedResult);

      const result = await controller.refreshTokens(mockRequest);

      expect(result).toEqual(expectedResult);
      expect(authService.refreshTokens).toHaveBeenCalledWith(
        '1',
        'valid-refresh-token',
      );
    });

    it('should throw UnauthorizedException if refresh token not found', async () => {
      const mockRequest = {
        user: { userId: '1', email: 'test@example.com' },
        headers: {},
      } as any;

      await expect(controller.refreshTokens(mockRequest)).rejects.toThrow(
        UnauthorizedException,
      );
      await expect(controller.refreshTokens(mockRequest)).rejects.toThrow(
        'Refresh token not found',
      );
    });
  });

  describe('logout', () => {
    it('should logout user successfully', async () => {
      const mockRequest = {
        user: { userId: '1', email: 'test@example.com' },
      } as any;

      const expectedResult = { message: 'Logged out successfully' };

      mockAuthService.logout.mockResolvedValue(expectedResult);

      const result = await controller.logout(mockRequest);

      expect(result).toEqual(expectedResult);
      expect(authService.logout).toHaveBeenCalledWith('1');
    });
  });

  describe('getProfile', () => {
    it('should return current user profile', () => {
      const mockRequest = {
        user: { userId: '1', email: 'test@example.com' },
      } as any;

      const result = controller.getProfile(mockRequest);

      expect(result).toEqual({
        userId: '1',
        email: 'test@example.com',
      });
    });
  });

  describe('updateProfile', () => {
    it('should update user profile', async () => {
      const mockRequest = {
        user: { userId: '1', email: 'test@example.com' },
      } as any;

      const updateData: UpdateProfileDto = {
        name: 'Updated Name',
      };

      const expectedResult = {
        message: 'Profile updated successfully',
        user: {
          id: '1',
          email: 'test@example.com',
          name: 'Updated Name',
          isVerified: true,
        },
      };

      mockAuthService.updateProfile.mockResolvedValue(expectedResult);

      const result = await controller.updateProfile(mockRequest, updateData);

      expect(result).toEqual(expectedResult);
      expect(authService.updateProfile).toHaveBeenCalledWith('1', updateData);
    });
  });
});
