import { DataSource } from 'typeorm';
import * as bcrypt from 'bcrypt';

export async function seedTestUsers(dataSource: DataSource) {
  const userRepository = dataSource.getRepository('users');

  // Hash password
  const hashedPassword = await bcrypt.hash('password123', 10);

  // Upsert verified test user
  const existingTestUser = await userRepository.findOne({
    where: { email: 'test@example.com' },
  });

  if (!existingTestUser) {
    await userRepository.save({
      email: 'test@example.com',
      name: 'Test User',
      password: hashedPassword,
      isVerified: true,
      verificationToken: null,
      isActive: true,
    });
    console.log('✅ Created verified test user: test@example.com');
  } else {
    // Update existing user to ensure it's verified
    await userRepository.update(
      { email: 'test@example.com' },
      {
        password: hashedPassword,
        isVerified: true,
        verificationToken: null,
        isActive: true,
      }
    );
    console.log('✅ Updated verified test user: test@example.com');
  }

  // Upsert unverified test user
  const existingUnverifiedUser = await userRepository.findOne({
    where: { email: 'unverified@example.com' },
  });

  if (!existingUnverifiedUser) {
    await userRepository.save({
      email: 'unverified@example.com',
      name: 'Unverified User',
      password: hashedPassword,
      isVerified: false,
      verificationToken: '00000000-0000-0000-0000-000000000000',
      isActive: true,
    });
    console.log('✅ Created unverified test user: unverified@example.com');
  } else {
    // Update existing user to ensure it's unverified
    await userRepository.update(
      { email: 'unverified@example.com' },
      {
        password: hashedPassword,
        isVerified: false,
        verificationToken: '00000000-0000-0000-0000-000000000000',
        isActive: true,
      }
    );
    console.log('✅ Updated unverified test user: unverified@example.com');
  }
}
