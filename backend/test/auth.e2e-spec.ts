import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from '../src/users/entities/user.entity';
import { Repository } from 'typeorm';

describe('AuthController (e2e)', () => {
  let app: INestApplication;
  let userRepository: Repository<User>;
  let accessToken: string;
  let refreshToken: string;
  let verificationToken: string;
  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = 'Password123!';
  const testName = 'Test User';

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );

    await app.init();

    userRepository = moduleFixture.get<Repository<User>>(
      getRepositoryToken(User),
    );
  });

  afterAll(async () => {
    // Cleanup: Delete test user
    await userRepository.delete({ email: testEmail });
    await app.close();
  });

  describe('POST /auth/register', () => {
    it('should register a new user', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: testEmail,
          name: testName,
          password: testPassword,
        })
        .expect(201)
        .expect((res) => {
          expect(res.body).toHaveProperty('message');
          expect(res.body.message).toContain('Registration successful');
        });
    });

    it('should fail with duplicate email', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: testEmail,
          name: testName,
          password: testPassword,
        })
        .expect(409)
        .expect((res) => {
          expect(res.body.message).toContain('already exists');
        });
    });

    it('should fail with invalid email', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'invalid-email',
          name: testName,
          password: testPassword,
        })
        .expect(400);
    });

    it('should fail with short password', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'another@example.com',
          name: testName,
          password: 'short',
        })
        .expect(400);
    });

    it('should fail with missing fields', () => {
      return request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: 'test@example.com',
        })
        .expect(400);
    });
  });

  describe('POST /auth/login (before verification)', () => {
    it('should fail to login with unverified email', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testEmail,
          password: testPassword,
        })
        .expect(401)
        .expect((res) => {
          expect(res.body.message).toContain('verify your email');
        });
    });
  });

  describe('GET /auth/verify/:token', () => {
    beforeAll(async () => {
      // Get verification token from database
      const user = await userRepository.findOne({ where: { email: testEmail } });
      verificationToken = user?.verificationToken || '';
    });

    it('should fail with invalid token', () => {
      return request(app.getHttpServer())
        .get('/auth/verify/invalid-token-123')
        .expect(400)
        .expect((res) => {
          expect(res.body.message).toContain('Invalid or expired');
        });
    });

    it('should verify email with valid token', () => {
      return request(app.getHttpServer())
        .get(`/auth/verify/${verificationToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.message).toContain('verified successfully');
        });
    });

    it('should fail to verify already verified email', () => {
      return request(app.getHttpServer())
        .get(`/auth/verify/${verificationToken}`)
        .expect(400)
        .expect((res) => {
          expect(res.body.message).toContain('already verified');
        });
    });
  });

  describe('POST /auth/resend-verification/:email', () => {
    it('should fail for already verified user', () => {
      return request(app.getHttpServer())
        .post(`/auth/resend-verification/${testEmail}`)
        .expect(400)
        .expect((res) => {
          expect(res.body.message).toContain('already verified');
        });
    });

    it('should fail for non-existent user', () => {
      return request(app.getHttpServer())
        .post('/auth/resend-verification/nonexistent@example.com')
        .expect(404)
        .expect((res) => {
          expect(res.body.message).toContain('not found');
        });
    });
  });

  describe('POST /auth/login (after verification)', () => {
    it('should login with valid credentials', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testEmail,
          password: testPassword,
        })
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('accessToken');
          expect(res.body).toHaveProperty('refreshToken');
          expect(res.body).toHaveProperty('user');
          expect(res.body.user.email).toBe(testEmail);
          expect(res.body.user.name).toBe(testName);
          expect(res.body.user.isVerified).toBe(true);

          // Store tokens for later tests
          accessToken = res.body.accessToken;
          refreshToken = res.body.refreshToken;
        });
    });

    it('should fail with invalid password', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testEmail,
          password: 'WrongPassword123!',
        })
        .expect(401)
        .expect((res) => {
          expect(res.body.message).toContain('Invalid credentials');
        });
    });

    it('should fail with non-existent user', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: 'nonexistent@example.com',
          password: testPassword,
        })
        .expect(401);
    });

    it('should fail with missing credentials', () => {
      return request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: testEmail,
        })
        .expect(400);
    });
  });

  describe('GET /auth/profile', () => {
    it('should fail without auth token', () => {
      return request(app.getHttpServer()).get('/auth/profile').expect(401);
    });

    it('should get profile with valid token', () => {
      return request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.userId).toBeDefined();
          expect(res.body.email).toBe(testEmail);
        });
    });

    it('should fail with invalid token', () => {
      return request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);
    });
  });

  describe('PUT /auth/profile', () => {
    it('should fail without auth token', () => {
      return request(app.getHttpServer())
        .put('/auth/profile')
        .send({ name: 'Updated Name' })
        .expect(401);
    });

    it('should update profile with valid token', () => {
      return request(app.getHttpServer())
        .put('/auth/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ name: 'Updated Test User' })
        .expect(200)
        .expect((res) => {
          expect(res.body.message).toContain('updated successfully');
          expect(res.body.user.name).toBe('Updated Test User');
          expect(res.body.user.email).toBe(testEmail);
        });
    });

    it('should fail with invalid email format', () => {
      return request(app.getHttpServer())
        .put('/auth/profile')
        .set('Authorization', `Bearer ${accessToken}`)
        .send({ email: 'invalid-email' })
        .expect(400);
    });
  });

  describe('POST /auth/refresh', () => {
    it('should fail without refresh token', () => {
      return request(app.getHttpServer()).post('/auth/refresh').expect(401);
    });

    it('should refresh tokens with valid refresh token', () => {
      return request(app.getHttpServer())
        .post('/auth/refresh')
        .set('Authorization', `Bearer ${refreshToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body).toHaveProperty('accessToken');
          expect(res.body).toHaveProperty('refreshToken');

          // Update tokens for subsequent tests
          accessToken = res.body.accessToken;
          refreshToken = res.body.refreshToken;
        });
    });

    it('should fail with access token instead of refresh token', () => {
      return request(app.getHttpServer())
        .post('/auth/refresh')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(401);
    });

    it('should fail with invalid refresh token', () => {
      return request(app.getHttpServer())
        .post('/auth/refresh')
        .set('Authorization', 'Bearer invalid-refresh-token')
        .expect(401);
    });
  });

  describe('POST /auth/logout', () => {
    it('should fail without auth token', () => {
      return request(app.getHttpServer()).post('/auth/logout').expect(401);
    });

    it('should logout successfully with valid token', () => {
      return request(app.getHttpServer())
        .post('/auth/logout')
        .set('Authorization', `Bearer ${accessToken}`)
        .expect(200)
        .expect((res) => {
          expect(res.body.message).toContain('Logged out successfully');
        });
    });

    it('should fail to use refresh token after logout', async () => {
      // Try to refresh with old refresh token (should fail after logout)
      return request(app.getHttpServer())
        .post('/auth/refresh')
        .set('Authorization', `Bearer ${refreshToken}`)
        .expect(401);
    });
  });

  describe('Complete Authentication Flow', () => {
    const flowEmail = `flow-${Date.now()}@example.com`;

    afterAll(async () => {
      await userRepository.delete({ email: flowEmail });
    });

    it('should complete full registration -> verification -> login -> refresh -> logout flow', async () => {
      // Step 1: Register
      await request(app.getHttpServer())
        .post('/auth/register')
        .send({
          email: flowEmail,
          name: 'Flow Test User',
          password: testPassword,
        })
        .expect(201);

      // Step 2: Get verification token
      const user = await userRepository.findOne({ where: { email: flowEmail } });
      const token = user?.verificationToken || '';

      // Step 3: Verify email
      await request(app.getHttpServer())
        .get(`/auth/verify/${token}`)
        .expect(200);

      // Step 4: Login
      const loginResponse = await request(app.getHttpServer())
        .post('/auth/login')
        .send({
          email: flowEmail,
          password: testPassword,
        })
        .expect(200);

      const { accessToken: flowAccessToken, refreshToken: flowRefreshToken } =
        loginResponse.body;

      // Step 5: Access protected resource
      await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${flowAccessToken}`)
        .expect(200);

      // Step 6: Refresh tokens
      const refreshResponse = await request(app.getHttpServer())
        .post('/auth/refresh')
        .set('Authorization', `Bearer ${flowRefreshToken}`)
        .expect(200);

      const newAccessToken = refreshResponse.body.accessToken;

      // Step 7: Use new access token
      await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${newAccessToken}`)
        .expect(200);

      // Step 8: Logout
      await request(app.getHttpServer())
        .post('/auth/logout')
        .set('Authorization', `Bearer ${newAccessToken}`)
        .expect(200);

      // Step 9: Verify tokens are invalidated
      await request(app.getHttpServer())
        .get('/auth/profile')
        .set('Authorization', `Bearer ${newAccessToken}`)
        .expect(401);
    });
  });
});
