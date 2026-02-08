import { execSync } from 'child_process';
import * as path from 'path';
import { chromium, FullConfig } from '@playwright/test';

async function globalSetup(config: FullConfig) {
  console.log('Starting backend services with docker-compose...');
  
  const projectRoot = path.resolve(__dirname, '..', '..');
  
  try {
    // Start postgres first and wait for it
    console.log('Starting PostgreSQL...');
    execSync('docker-compose up -d postgres', {
      stdio: 'pipe',
      cwd: projectRoot,
    });
    
    // Wait for postgres to be healthy
    console.log('Waiting for PostgreSQL to be ready...');
    const maxDbAttempts = 30;
    for (let i = 0; i < maxDbAttempts; i++) {
      try {
        execSync('docker-compose exec -T postgres pg_isready -U musapp -d musapp_db', {
          stdio: 'pipe',
          cwd: projectRoot,
        });
        console.log('PostgreSQL is ready!');
        break;
      } catch {
        if (i === maxDbAttempts - 1) {
          throw new Error('PostgreSQL failed to start within 30 seconds');
        }
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    // Now start backend
    console.log('Starting backend...');
    try {
      execSync('docker-compose up -d backend 2>&1', {
        cwd: projectRoot,
      });
    } catch (error: any) {
      // Ignore exit code 130 (interrupted) and warnings, check if container actually started
      if (error.status !== 130 && !error.output?.toString().includes('Container musapp-backend')) {
        throw error;
      }
    }
    
    console.log('Waiting for backend to be ready...');
    
    // Wait for backend health check (max 60 seconds)
    const maxAttempts = 60;
    for (let i = 0; i < maxAttempts; i++) {
      try {
        execSync('curl -f http://localhost:3000/health/live', {
          stdio: 'pipe',
        });
        console.log('Backend is ready!');
        break;
      } catch {
        if (i === maxAttempts - 1) {
          throw new Error('Backend failed to start within 60 seconds');
        }
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
    
    // Delete existing test user if exists
    console.log('Cleaning up old test user...');
    try {
      execSync(`docker-compose exec -T postgres psql -U musapp -d musapp_db -c "DELETE FROM users WHERE email = 'test@example.com';"`, {
        stdio: 'pipe',
        cwd: projectRoot,
      });
    } catch (error) {
      // Ignore error if user doesn't exist
    }
    
    // Create and verify test user
    console.log('Creating test user...');
    const browser = await chromium.launch();
    const page = await browser.newPage();
    
    try {
      const baseURL = config.projects[0].use?.baseURL || 'http://localhost:4200';
      
      // Wait for frontend to be available
      await page.goto(`${baseURL}/register`, { timeout: 120000 });
      
      // Register test user
      const testEmail = 'test@example.com';
      const testPassword = 'Password123!';
      
      await page.fill('input[type="email"]', testEmail);
      await page.fill('input[formControlName="name"]', 'Test User');
      await page.fill('input[type="password"]', testPassword);
      await page.fill('input[formControlName="confirmPassword"]', testPassword);
      
      await page.waitForTimeout(500);
      
      const submitButton = page.locator('button[type="submit"]');
      await submitButton.click();
      
      // Wait for registration to complete
      await page.waitForTimeout(2000);
      
      // Verify email via database
      console.log('Verifying test user email...');
      execSync(`docker-compose exec -T postgres psql -U musapp -d musapp_db -c 'UPDATE users SET "isVerified" = true WHERE email = '"'"'${testEmail}'"'"';'`, {
        stdio: 'pipe',
        cwd: projectRoot,
      });
      
      console.log('Test user created and verified!');
    } catch (error) {
      console.error('Failed to create test user:', error);
    } finally {
      await browser.close();
    }
    
  } catch (error) {
    console.error('Failed to start backend:', error);
    // Cleanup on failure
    try {
      execSync('docker-compose down', {
        stdio: 'pipe',
        cwd: projectRoot,
      });
    } catch {}
    throw error;
  }
}

export default globalSetup;
