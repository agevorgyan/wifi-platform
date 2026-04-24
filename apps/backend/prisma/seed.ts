import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

async function main() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const prisma = new PrismaClient({ adapter });

  const business = await prisma.business.create({
    data: { name: 'Test Cafe', plan: 'starter' },
  });
  console.log('Business created:', business.id);

  const location = await prisma.location.create({
    data: {
      business_id: business.id,
      name: 'Main Branch',
      router_ip: '192.168.88.1',
      router_username: 'admin',
      router_password: 'password',
    },
  });
  console.log('Location created:', location.id);

  const ad = await prisma.ad.create({
    data: {
      business_id: business.id,
      title: 'Welcome Ad',
      media_url: 'https://example.com/ad.jpg',
      type: 'image',
      duration_seconds: 5,
      skip_allowed: false,
      is_active: true,
    },
  });
  console.log('Ad created:      ', ad.id);

  console.log('\n--- Use these IDs for testing ---');
  console.log(`business_id:  ${business.id}`);
  console.log(`location_id:  ${location.id}`);
  console.log(`ad_id:        ${ad.id}`);

  await prisma.$disconnect();
}

main().catch((e) => { console.error(e); process.exit(1); });
