const dayjs = require('dayjs');
const knex = require('../db/knex');
const teamBonusQueue = require('../queues/teamBonusQueue');

const DIRECT_PERCENTAGE = 0.1;
const TEAM_PERCENTAGE = 0.05;
const TEAM_BONUS_DELAY_MINUTES = Number(
  process.env.TEAM_BONUS_DELAY_MINUTES || 60,
);

async function enqueueTeamBonusPayment(bonus) {
  const delayMs = Math.max(0, dayjs(bonus.scheduled_at).diff(dayjs()));
  await teamBonusQueue.add(
    'team-bonus-payment',
    { bonusId: bonus.id },
    {
      delay: delayMs,
      removeOnComplete: true,
      removeOnFail: false,
    },
  );
}

function scheduleBonusJobAfterCommit(bonus, db) {
  const handler = () =>
    enqueueTeamBonusPayment(bonus).catch((error) => {
      console.error('[bonusService] Failed to enqueue team bonus job', {
        bonusId: bonus.id,
        error,
      });
    });

  if (db && typeof db.afterCommit === 'function') {
    db.afterCommit(handler);
  } else {
    handler();
  }
}

async function createDirectBonus({ purchaseId, userId, packagePrice }, db = knex) {
  const amount = packagePrice * DIRECT_PERCENTAGE;
  const [bonus] = await db('bonuses')
    .insert({
      purchase_id: purchaseId,
      user_id: userId,
      type: 'direct',
      percentage: DIRECT_PERCENTAGE,
      amount,
      status: 'paid',
      paid_at: db.fn.now(),
    })
    .returning('*');

  return bonus;
}

async function scheduleTeamBonus({ purchaseId, userId, packagePrice, scheduledAt }, db = knex) {
  const amount = packagePrice * TEAM_PERCENTAGE;
  const [bonus] = await db('bonuses')
    .insert({
      purchase_id: purchaseId,
      user_id: userId,
      type: 'team',
      percentage: TEAM_PERCENTAGE,
      amount,
      status: 'scheduled',
      scheduled_at: scheduledAt,
    })
    .returning('*');

  scheduleBonusJobAfterCommit(bonus, db);

  return bonus;
}

async function scheduleTeamBonusesForUpline({ purchaseId, upline, packagePrice }, db = knex) {
  const scheduledAt = dayjs()
    .add(TEAM_BONUS_DELAY_MINUTES, 'minute')
    .toDate();

  const results = [];

  for (const ancestor of upline) {
    const bonus = await scheduleTeamBonus(
      {
        purchaseId,
        userId: ancestor.id,
        packagePrice,
        scheduledAt,
      },
      db,
    );
    results.push(bonus);
  }

  return results;
}

async function payScheduledBonusById(bonusId, db = knex) {
  const [updated] = await db('bonuses')
    .where({ id: bonusId, type: 'team', status: 'scheduled' })
    .update({
      status: 'paid',
      paid_at: db.fn.now(),
    })
    .returning('*');

  return updated;
}

async function processDueTeamBonuses(referenceDate = new Date(), db = knex) {
  const updated = await db('bonuses')
    .where({ type: 'team', status: 'scheduled' })
    .andWhere('scheduled_at', '<=', referenceDate)
    .update({
      status: 'paid',
      paid_at: db.fn.now(),
    })
    .returning('*');

  return updated;
}

function listBonuses(db = knex) {
  return db('bonuses').select('*').orderBy('id', 'asc');
}

function getBonusesByUser(userId, db = knex) {
  return db('bonuses').where({ user_id: userId }).orderBy('created_at', 'asc');
}

module.exports = {
  DIRECT_PERCENTAGE,
  TEAM_PERCENTAGE,
  TEAM_BONUS_DELAY_MINUTES,
  createDirectBonus,
  scheduleTeamBonusesForUpline,
  payScheduledBonusById,
  processDueTeamBonuses,
  listBonuses,
  getBonusesByUser,
};


