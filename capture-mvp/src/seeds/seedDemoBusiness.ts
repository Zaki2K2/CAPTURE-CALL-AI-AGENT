import { connectDatabase, disconnectDatabase } from '../config/database';
import { Business } from '../models/Business';
import { rapidFixPlumbingDemoBusiness } from './demoBusiness';

async function seed(): Promise<void> {
  await connectDatabase();

  const business = await Business.findOneAndUpdate(
    { businessName: rapidFixPlumbingDemoBusiness.businessName },
    rapidFixPlumbingDemoBusiness,
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  console.log(`Seeded demo business: ${business.businessName} (${String(business._id)})`);
  await disconnectDatabase();
}

seed().catch(async (error) => {
  console.error('Failed to seed demo business', error);
  await disconnectDatabase();
  process.exit(1);
});
