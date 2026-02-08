import { execSync } from 'child_process';
import * as path from 'path';

async function globalTeardown() {
  console.log('Stopping backend services...');
  
  const projectRoot = path.resolve(__dirname, '..', '..');
  
  try {
    execSync('docker-compose down', {
      stdio: 'inherit',
      cwd: projectRoot,
    });
    console.log('Backend services stopped.');
  } catch (error) {
    console.error('Failed to stop backend:', error);
  }
}

export default globalTeardown;
