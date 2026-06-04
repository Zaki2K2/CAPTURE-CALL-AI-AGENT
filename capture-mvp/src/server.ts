import { createApp } from './app';
import { connectDatabase } from './config/database';
import { env } from './config/env';

async function main(): Promise<void> {
  await connectDatabase();

  const app = createApp();
  app.listen(env.PORT, () => {
    console.log(`CAPTURE MVP listening on port ${env.PORT}`);
  });
}

main().catch((error) => {
  console.error('Failed to start CAPTURE MVP', error);
  process.exit(1);
});
