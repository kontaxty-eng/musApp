import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient } from '@angular/common/http';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';
import { Auth, LoginData, RegisterData, User, LoginResponse, RefreshResponse, RegisterResponse, VerifyResponse, UpdateProfileResponse } from './auth';
import { environment } from '../../environments/environment';

describe('Auth Service', () => {
  setupTestBed();
  
  let service: Auth;
  let httpMock: HttpTestingController;
  const apiUrl = environment.apiUrl || 'http://localhost:3000';

  const mockUser: User = {
    id: 'user-123',
    email: 'test@example.com',
    name: 'Test User',
    isVerified: true,
  };

  const mockLoginResponse: LoginResponse = {
    accessToken: 'access-token-123',
    refreshToken: 'refresh-token-456',
    user: mockUser,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        Auth,
        provideHttpClient(),
        provideHttpClientTesting(),
      ],
    });

    service = TestBed.inject(Auth);
    httpMock = TestBed.inject(HttpTestingController);
    localStorage.clear();
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('Initialization', () => {
    it('should load user from localStorage on initialization', () => {
      localStorage.setItem('user', JSON.stringify(mockUser));
      
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [Auth, provideHttpClient(), provideHttpClientTesting()],
      });
      const newService = TestBed.inject(Auth);
      
      expect(newService.getCurrentUser()).toEqual(mockUser);
    });

    it('should have null user when localStorage is empty', () => {
      expect(service.getCurrentUser()).toBeNull();
    });
  });

  describe('register', () => {
    it('should register a new user', async () => {
      const registerData: RegisterData = {
        email: 'newuser@example.com',
        name: 'New User',
        password: 'password123',
      };

      const response: RegisterResponse = {
        message: 'Registration successful. Please check your email.',
      };

      const promise = new Promise<RegisterResponse>((resolve) => {
        service.register(registerData).subscribe((res) => {
          expect(res).toEqual(response);
          resolve(res);
        });
      });

      const req = httpMock.expectOne(`${apiUrl}/auth/register`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(registerData);
      req.flush(response);

      await promise;
    });
  });

  describe('verifyEmail', () => {
    it('should verify email with token', async () => {
      const token = 'verification-token';
      const response: VerifyResponse = {
        message: 'Email verified successfully',
      };

      const promise = new Promise<VerifyResponse>((resolve) => {
        service.verifyEmail(token).subscribe((res) => {
          expect(res).toEqual(response);
          resolve(res);
        });
      });

      const req = httpMock.expectOne(`${apiUrl}/auth/verify-email?token=${token}`);
      expect(req.request.method).toBe('GET');
      req.flush(response);

      await promise;
    });
  });

  describe('resendVerification', () => {
    it('should resend verification email', async () => {
      const email = 'test@example.com';
      const response: RegisterResponse = {
        message: 'Verification email sent',
      };

      const promise = new Promise<RegisterResponse>((resolve) => {
        service.resendVerification(email).subscribe((res) => {
          expect(res).toEqual(response);
          resolve(res);
        });
      });

      const req = httpMock.expectOne(`${apiUrl}/auth/resend-verification`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ email });
      req.flush(response);

      await promise;
    });
  });

  describe('login', () => {
    it('should login and store tokens and user', async () => {
      const loginData: LoginData = {
        email: 'test@example.com',
        password: 'password123',
      };

      const promise = new Promise<LoginResponse>((resolve) => {
        service.login(loginData).subscribe((res) => {
          expect(res).toEqual(mockLoginResponse);
          expect(localStorage.getItem('accessToken')).toBe('access-token-123');
          expect(localStorage.getItem('refreshToken')).toBe('refresh-token-456');
          expect(localStorage.getItem('user')).toBe(JSON.stringify(mockUser));
          expect(service.getCurrentUser()).toEqual(mockUser);
          resolve(res);
        });
      });

      const req = httpMock.expectOne(`${apiUrl}/auth/login`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(loginData);
      req.flush(mockLoginResponse);

      await promise;
    });

    it('should update currentUser$ observable on login', async () => {
      const loginData: LoginData = {
        email: 'test@example.com',
        password: 'password123',
      };

      const userPromise = new Promise<User>((resolve) => {
        service.currentUser$.subscribe((user) => {
          if (user) {
            expect(user).toEqual(mockUser);
            resolve(user);
          }
        });
      });

      service.login(loginData).subscribe();

      const req = httpMock.expectOne(`${apiUrl}/auth/login`);
      req.flush(mockLoginResponse);

      await userPromise;
    });
  });

  describe('refreshToken', () => {
    it('should refresh access token', async () => {
      localStorage.setItem('refreshToken', 'old-refresh-token');
      
      const refreshResponse: RefreshResponse = {
        accessToken: 'new-access-token',
        refreshToken: 'new-refresh-token',
      };

      const promise = new Promise<RefreshResponse>((resolve) => {
        service.refreshToken().subscribe((res) => {
          expect(res).toEqual(refreshResponse);
          expect(localStorage.getItem('accessToken')).toBe('new-access-token');
          expect(localStorage.getItem('refreshToken')).toBe('new-refresh-token');
          resolve(res);
        });
      });

      const req = httpMock.expectOne(`${apiUrl}/auth/refresh`);
      expect(req.request.method).toBe('POST');
      expect(req.request.headers.get('Authorization')).toBe('Bearer old-refresh-token');
      req.flush(refreshResponse);

      await promise;
    });
  });

  describe('logout', () => {
    it('should logout and clear auth data', async () => {
      localStorage.setItem('accessToken', 'token');
      localStorage.setItem('refreshToken', 'refresh');
      localStorage.setItem('user', JSON.stringify(mockUser));

      const promise = new Promise<void>((resolve) => {
        service.logout().subscribe(() => {
          expect(localStorage.getItem('accessToken')).toBeNull();
          expect(localStorage.getItem('refreshToken')).toBeNull();
          expect(localStorage.getItem('user')).toBeNull();
          expect(service.getCurrentUser()).toBeNull();
          resolve();
        });
      });

      const req = httpMock.expectOne(`${apiUrl}/auth/logout`);
      expect(req.request.method).toBe('POST');
      req.flush({});

      await promise;
    });
  });

  describe('getAccessToken', () => {
    it('should return access token from localStorage', () => {
      localStorage.setItem('accessToken', 'test-token');
      expect(service.getAccessToken()).toBe('test-token');
    });

    it('should return null when no token exists', () => {
      expect(service.getAccessToken()).toBeNull();
    });
  });

  describe('getRefreshToken', () => {
    it('should return refresh token from localStorage', () => {
      localStorage.setItem('refreshToken', 'test-refresh');
      expect(service.getRefreshToken()).toBe('test-refresh');
    });

    it('should return null when no token exists', () => {
      expect(service.getRefreshToken()).toBeNull();
    });
  });

  describe('isAuthenticated', () => {
    it('should return true when access token exists', () => {
      localStorage.setItem('accessToken', 'token');
      expect(service.isAuthenticated()).toBe(true);
    });

    it('should return false when no access token exists', () => {
      expect(service.isAuthenticated()).toBe(false);
    });
  });

  describe('getCurrentUser', () => {
    it('should return current user', () => {
      localStorage.setItem('user', JSON.stringify(mockUser));
      
      TestBed.resetTestingModule();
      TestBed.configureTestingModule({
        providers: [Auth, provideHttpClient(), provideHttpClientTesting()],
      });
      const newService = TestBed.inject(Auth);
      
      expect(newService.getCurrentUser()).toEqual(mockUser);
    });

    it('should return null when no user is logged in', () => {
      expect(service.getCurrentUser()).toBeNull();
    });
  });

  describe('clearAuthAndRedirect', () => {
    it('should clear all auth data', () => {
      localStorage.setItem('accessToken', 'token');
      localStorage.setItem('refreshToken', 'refresh');
      localStorage.setItem('user', JSON.stringify(mockUser));

      service.clearAuthAndRedirect();

      expect(localStorage.getItem('accessToken')).toBeNull();
      expect(localStorage.getItem('refreshToken')).toBeNull();
      expect(localStorage.getItem('user')).toBeNull();
      expect(service.getCurrentUser()).toBeNull();
    });
  });

  describe('updateProfile', () => {
    it('should update user profile', async () => {
      const updateData = { name: 'Updated Name', email: 'updated@example.com' };
      const updatedUser: User = { ...mockUser, name: 'Updated Name', email: 'updated@example.com' };
      const response: UpdateProfileResponse = {
        message: 'Profile updated',
        user: updatedUser,
      };

      const promise = new Promise<UpdateProfileResponse>((resolve) => {
        service.updateProfile(updateData).subscribe((res) => {
          expect(res).toEqual(response);
          expect(localStorage.getItem('user')).toBe(JSON.stringify(updatedUser));
          expect(service.getCurrentUser()).toEqual(updatedUser);
          resolve(res);
        });
      });

      const req = httpMock.expectOne(`${apiUrl}/auth/update-profile`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(updateData);
      req.flush(response);

      await promise;
    });

    it('should update password', async () => {
      const updateData = { password: 'newpassword123' };
      const response: UpdateProfileResponse = {
        message: 'Password updated',
        user: mockUser,
      };

      const promise = new Promise<UpdateProfileResponse>((resolve) => {
        service.updateProfile(updateData).subscribe((res) => {
          expect(res).toEqual(response);
          resolve(res);
        });
      });

      const req = httpMock.expectOne(`${apiUrl}/auth/update-profile`);
      expect(req.request.body).toEqual(updateData);
      req.flush(response);

      await promise;
    });
  });

  describe('deleteAccount', () => {
    it('should delete account and clear auth', async () => {
      localStorage.setItem('accessToken', 'token');
      localStorage.setItem('refreshToken', 'refresh');
      localStorage.setItem('user', JSON.stringify(mockUser));

      const response = { message: 'Account deleted' };

      const promise = new Promise<{ message: string }>((resolve) => {
        service.deleteAccount().subscribe((res) => {
          expect(res).toEqual(response);
          expect(localStorage.getItem('accessToken')).toBeNull();
          expect(localStorage.getItem('refreshToken')).toBeNull();
          expect(localStorage.getItem('user')).toBeNull();
          expect(service.getCurrentUser()).toBeNull();
          resolve(res);
        });
      });

      const req = httpMock.expectOne(`${apiUrl}/auth/delete-account`);
      expect(req.request.method).toBe('POST');
      req.flush(response);

      await promise;
    });
  });
});
