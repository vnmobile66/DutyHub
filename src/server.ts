import { app } from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './database/mongoose.js';

connectDatabase().then(() => {
  app.listen(env.PORT, () => console.log(`DutyHub API listening on port ${env.PORT}`));
}).catch((error: unknown) => {
  console.error('Database connection failed', error);
  process.exitCode = 1;
});
