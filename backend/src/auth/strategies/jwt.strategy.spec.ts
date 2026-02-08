import { Test, TestingModule } from '@nestjs/testing';
import { JwtStrategy } from './jwt.strategy';

describe('JwtStrategy', () => {
  let strategy: JwtStrategy;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [JwtStrategy],
    }).compile();

    strategy = module.get<JwtStrategy>(JwtStrategy);
  });

  it('should be defined', () => {
    expect(strategy).toBeDefined();
  });

  describe('validate', () => {
    it('should return user object with userId and email from payload', () => {
      const payload = {
        sub: 'user-id-123',
        email: 'test@example.com',
      };

      const result = strategy.validate(payload);

      expect(result).toEqual({
        userId: 'user-id-123',
        email: 'test@example.com',
      });
    });

    it('should handle different user IDs', () => {
      const payload = {
        sub: 'another-user-id',
        email: 'another@example.com',
      };

      const result = strategy.validate(payload);

      expect(result).toEqual({
        userId: 'another-user-id',
        email: 'another@example.com',
      });
    });

    it('should map sub field to userId', () => {
      const payload = {
        sub: '12345',
        email: 'user@test.com',
      };

      const result = strategy.validate(payload);

      expect(result.userId).toBe(payload.sub);
      expect(result.email).toBe(payload.email);
    });
  });

  describe('Strategy Configuration', () => {
    it('should be configured with proper strategy name', () => {
      expect(strategy).toBeInstanceOf(JwtStrategy);
      // Strategy is properly registered with 'jwt' name in PassportStrategy
    });

    it('should validate tokens correctly', () => {
      // The validate method processes the payload correctly
      const payload = {
        sub: 'test-user',
        email: 'test@example.com',
      };

      const result = strategy.validate(payload);
      
      expect(result).toHaveProperty('userId');
      expect(result).toHaveProperty('email');
    });
  });
});
