import { TestBed } from '@angular/core/testing';
import { HttpClient, HttpErrorResponse, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { authInterceptor } from './auth.interceptor';
import { Auth } from '../services/auth';
import { of, throwError } from 'rxjs';
import { setupTestBed } from '@analogjs/vitest-angular/setup-testbed';

describe('authInterceptor', () => {
  setupTestBed();
  
  let httpClient: HttpClient;
  let httpMock: HttpTestingController;
  let authService: Auth;
  let router: Router;

  const mockToken = 'mock-access-token';
  const mockNewToken = 'new-access-token';

  beforeEach(() => {
    const authServiceMock = {
      getAccessToken: vi.fn(),
      refreshToken: vi.fn(),
      clearAuthAndRedirect: vi.fn(),
    };

    const routerMock = {
      navigate: vi.fn(),
    };

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: Auth, useValue: authServiceMock },
        { provide: Router, useValue: routerMock },
      ],
    });

    httpClient = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
    authService = TestBed.inject(Auth);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    httpMock.verify();
  });

  describe('Token Injection', () => {
    it('should add Authorization header when token exists', () => {
      vi.spyOn(authService, 'getAccessToken').mockReturnValue(mockToken);

      httpClient.get('/api/users').subscribe();

      const req = httpMock.expectOne('/api/users');
      expect(req.request.headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
      req.flush({});
    });

    it('should not add Authorization header when token does not exist', () => {
      vi.spyOn(authService, 'getAccessToken').mockReturnValue(null);

      httpClient.get('/api/users').subscribe();

      const req = httpMock.expectOne('/api/users');
      expect(req.request.headers.has('Authorization')).toBe(false);
      req.flush({});
    });

    it('should not add Authorization header for login endpoint', () => {
      vi.spyOn(authService, 'getAccessToken').mockReturnValue(mockToken);

      httpClient.post('/auth/login', {}).subscribe();

      const req = httpMock.expectOne('/auth/login');
      expect(req.request.headers.has('Authorization')).toBe(false);
      req.flush({});
    });

    it('should not add Authorization header for register endpoint', () => {
      vi.spyOn(authService, 'getAccessToken').mockReturnValue(mockToken);

      httpClient.post('/auth/register', {}).subscribe();

      const req = httpMock.expectOne('/auth/register');
      expect(req.request.headers.has('Authorization')).toBe(false);
      req.flush({});
    });

    it('should not add Authorization header for verify-email endpoint', () => {
      vi.spyOn(authService, 'getAccessToken').mockReturnValue(mockToken);

      httpClient.post('/auth/verify-email', {}).subscribe();

      const req = httpMock.expectOne('/auth/verify-email');
      expect(req.request.headers.has('Authorization')).toBe(false);
      req.flush({});
    });

    it('should not add Authorization header for resend-verification endpoint', () => {
      vi.spyOn(authService, 'getAccessToken').mockReturnValue(mockToken);

      httpClient.post('/auth/resend-verification', {}).subscribe();

      const req = httpMock.expectOne('/auth/resend-verification');
      expect(req.request.headers.has('Authorization')).toBe(false);
      req.flush({});
    });
  });

  describe('Token Refresh on 401', () => {
    it('should refresh token and retry request on 401 error', async () => {
      vi.spyOn(authService, 'getAccessToken')
        .mockReturnValueOnce(mockToken)
        .mockReturnValueOnce(mockNewToken);
      vi.spyOn(authService, 'refreshToken').mockReturnValue(of({ accessToken: mockNewToken }));

      const promise = new Promise((resolve) => {
        httpClient.get('/api/protected').subscribe({
          next: (response) => {
            expect(response).toEqual({ data: 'success' });
            expect(authService.refreshToken).toHaveBeenCalled();
            resolve(true);
          },
        });
      });

      // First request fails with 401
      const req1 = httpMock.expectOne('/api/protected');
      expect(req1.request.headers.get('Authorization')).toBe(`Bearer ${mockToken}`);
      req1.flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });

      // Retry request with new token
      const req2 = httpMock.expectOne('/api/protected');
      expect(req2.request.headers.get('Authorization')).toBe(`Bearer ${mockNewToken}`);
      req2.flush({ data: 'success' });

      await promise;
    });

    it('should not refresh token for auth endpoints on 401', async () => {
      vi.spyOn(authService, 'getAccessToken').mockReturnValue(null);
      vi.spyOn(authService, 'refreshToken');

      const promise = new Promise((resolve) => {
        httpClient.post('/auth/login', {}).subscribe({
          error: (error) => {
            expect(error.status).toBe(401);
            expect(authService.refreshToken).not.toHaveBeenCalled();
            resolve(true);
          },
        });
      });

      const req = httpMock.expectOne('/auth/login');
      req.flush({ message: 'Invalid credentials' }, { status: 401, statusText: 'Unauthorized' });

      await promise;
    });

    it('should not refresh token for refresh endpoint on 401', async () => {
      vi.spyOn(authService, 'getAccessToken').mockReturnValue(mockToken);
      vi.spyOn(authService, 'refreshToken');

      const promise = new Promise((resolve) => {
        httpClient.post('/auth/refresh', {}).subscribe({
          error: (error) => {
            expect(error.status).toBe(401);
            expect(authService.refreshToken).not.toHaveBeenCalled();
            resolve(true);
          },
        });
      });

      const req = httpMock.expectOne('/auth/refresh');
      req.flush({ message: 'Invalid refresh token' }, { status: 401, statusText: 'Unauthorized' });

      await promise;
    });

    it('should clear auth and redirect on refresh failure', async () => {
      vi.spyOn(authService, 'getAccessToken').mockReturnValue(mockToken);
      vi.spyOn(authService, 'refreshToken').mockReturnValue(
        throwError(() => new HttpErrorResponse({ status: 401, statusText: 'Unauthorized' }))
      );
      vi.spyOn(authService, 'clearAuthAndRedirect');
      vi.spyOn(router, 'navigate');

      const promise = new Promise((resolve) => {
        httpClient.get('/api/protected').subscribe({
          error: (error) => {
            expect(error.status).toBe(401);
            expect(authService.clearAuthAndRedirect).toHaveBeenCalled();
            expect(router.navigate).toHaveBeenCalledWith(['/login']);
            resolve(true);
          },
        });
      });

      const req = httpMock.expectOne('/api/protected');
      req.flush({ message: 'Unauthorized' }, { status: 401, statusText: 'Unauthorized' });

      await promise;
    });
  });

  describe('Non-401 Errors', () => {
    it('should pass through 403 errors without refreshing', async () => {
      vi.spyOn(authService, 'getAccessToken').mockReturnValue(mockToken);
      vi.spyOn(authService, 'refreshToken');

      const promise = new Promise((resolve) => {
        httpClient.get('/api/forbidden').subscribe({
          error: (error) => {
            expect(error.status).toBe(403);
            expect(authService.refreshToken).not.toHaveBeenCalled();
            resolve(true);
          },
        });
      });

      const req = httpMock.expectOne('/api/forbidden');
      req.flush({ message: 'Forbidden' }, { status: 403, statusText: 'Forbidden' });

      await promise;
    });

    it('should pass through 404 errors without refreshing', async () => {
      vi.spyOn(authService, 'getAccessToken').mockReturnValue(mockToken);
      vi.spyOn(authService, 'refreshToken');

      const promise = new Promise((resolve) => {
        httpClient.get('/api/notfound').subscribe({
          error: (error) => {
            expect(error.status).toBe(404);
            expect(authService.refreshToken).not.toHaveBeenCalled();
            resolve(true);
          },
        });
      });

      const req = httpMock.expectOne('/api/notfound');
      req.flush({ message: 'Not found' }, { status: 404, statusText: 'Not Found' });

      await promise;
    });

    it('should pass through 500 errors without refreshing', async () => {
      vi.spyOn(authService, 'getAccessToken').mockReturnValue(mockToken);
      vi.spyOn(authService, 'refreshToken');

      const promise = new Promise((resolve) => {
        httpClient.get('/api/error').subscribe({
          error: (error) => {
            expect(error.status).toBe(500);
            expect(authService.refreshToken).not.toHaveBeenCalled();
            resolve(true);
          },
        });
      });

      const req = httpMock.expectOne('/api/error');
      req.flush({ message: 'Server error' }, { status: 500, statusText: 'Internal Server Error' });

      await promise;
    });
  });

  describe('Successful Requests', () => {
    it('should pass through successful requests without modification', async () => {
      vi.spyOn(authService, 'getAccessToken').mockReturnValue(mockToken);

      const promise = new Promise((resolve) => {
        httpClient.get('/api/data').subscribe({
          next: (response) => {
            expect(response).toEqual({ data: 'test' });
            resolve(true);
          },
        });
      });

      const req = httpMock.expectOne('/api/data');
      req.flush({ data: 'test' });

      await promise;
    });
  });
});
