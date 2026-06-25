import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data
  await prisma.user.deleteMany();

  // Create admin user
  const adminPassword = await bcrypt.hash('Admin@123', 12);
  const admin = await prisma.user.create({
    data: {
      firstName: 'Super',
      lastName: 'Admin',
      email: 'admin@authsystem.com',
      password: adminPassword,
      role: Role.ADMIN,
      isVerified: true,
      verificationToken: null,
    },
  });
  console.log(`✅ Admin user created: ${admin.email}`);

  // Create regular user
  const userPassword = await bcrypt.hash('User@123', 12);
  const user = await prisma.user.create({
    data: {
      firstName: 'John',
      lastName: 'Doe',
      email: 'user@authsystem.com',
      password: userPassword,
      role: Role.USER,
      isVerified: true,
      verificationToken: null,
    },
  });
  console.log(`✅ Regular user created: ${user.email}`);

  console.log('🎉 Seeding completed successfully!');
  console.log('\n📋 Test Accounts:');
  console.log('   Admin: admin@authsystem.com / Admin@123');
  console.log('   User:  user@authsystem.com  / User@123');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });