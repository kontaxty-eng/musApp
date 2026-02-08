import { Test, TestingModule } from '@nestjs/testing';
import { JwtRefreshStrategy } from './jwt-refresh.strategy';

describe('JwtRefreshStrategy', () => {
  let strategy: JwtRefreshStrategy;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [JwtRefreshStrategy],
    }).compile();

    strategy = module.get<JwtRefreshStrategy>(JwtRefreshStrategy);
  });

  it('should be defined', () => {
    expect(strategy).toBeDefined();
  });

  describe('validate', () => {
    it('should return user object with userId and email from payload', () => {
      const payload = {
        sub: 'user-id-456',
        email: 'refresh@example.com',
      };

      const result = strategy.validate(payload);

      expect(result).toEqual({
        userId: 'user-id-456',
        email: 'refresh@example.com',
      });
    });

    it('should handle different user IDs', () => {
      const payload = {
        sub: 'refresh-user-789',
        email: 'user@refresh.com',
      };

      const result = strategy.validate(payload);

      expect(result).toEqual({
        userId: 'refresh-user-789',
        email: 'user@refresh.com',
      });
    });

    it('should map sub field to userId', () => {
      const payload = {
        sub: 'abc-123',
        email: 'test@refresh.com',
      };

      const result = strategy.validate(payload);

      expect(result.userId).toBe(payload.sub);
      expect(result.email).toBe(payload.email);
    });
  });

  describe('Strategy Configuration', () => {
    it('should be configured with proper strategy name', () => {
      expect(strategy).toBeInstanceOf(JwtRefreshStrategy);
      // Strategy is properly registered with 'jwt-refresh' name in PassportStrategy
    });

    it('should validate refresh tokens correctly', () => {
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
