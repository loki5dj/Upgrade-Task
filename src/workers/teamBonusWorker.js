require('dotenv').config();

const { Worker } = require('bullmq');
const redisConfig = require('../config/redis');
const { payScheduledBonusById } = require('../services/bonusService');

const worker = new Worker(
  'team-bonuses',
  async (job) => {
    const { bonusId } = job.data;
    const bonus = await payScheduledBonusById(bonusId);
    if (!bonus) {
      console.warn(
        `[teamBonusWorker] Bonus ${bonusId} not found or already processed`,
      );
      return null;
    }
    console.log(
      `[teamBonusWorker] Paid team bonus ${bonus.id} for user ${bonus.user_id}`,
    );
    return bonus.id;
  },
  {
    connection: redisConfig,
  },
);

worker.on('failed', (job, err) => {
  console.error(
    `[teamBonusWorker] Job ${job?.id} failed for bonus ${job?.data?.bonusId}`,
    err,
  );
});

console.log('[teamBonusWorker] BullMQ worker listening for team bonus jobs');


