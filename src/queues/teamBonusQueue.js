const { Queue } = require('bullmq');
const redisConfig = require('../config/redis');

const teamBonusQueue = new Queue('team-bonuses', {
  connection: redisConfig,
});

module.exports = teamBonusQueue;


