import { DataSource } from 'typeorm';
import { seedTestUsers } from './test-users.seed';

async function runSeeds() {
  // Create database connection
  const dataSource = new DataSource({
    type: 'postgres',
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    username: process.env.DB_USERNAME || 'musapp',
    password: process.env.DB_PASSWORD || 'musapp123',
    database: process.env.DB_NAME || 'musapp_db',
    entities: [__dirname + '/../../**/*.entity{.ts,.js}'],
    synchronize: false,
  });

  try {
    await dataSource.initialize();
    console.log('🔌 Database connected');

    // Run seeds
    console.log('\n🌱 Seeding test users...');
    await seedTestUsers(dataSource);

    console.log('\n✅ All seeds completed successfully!\n');
  } catch (error) {
    console.error('❌ Error running seeds:', error);
    process.exit(1);
  } finally {
    await dataSource.destroy();
  }
}

runSeeds();
