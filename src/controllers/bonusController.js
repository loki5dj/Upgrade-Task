const {
  listBonuses,
  processDueTeamBonuses,
} = require('../services/bonusService');

async function handleListBonuses(req, res, next) {
  try {
    const bonuses = await listBonuses();
    res.json(bonuses);
  } catch (error) {
    next(error);
  }
}

async function handleProcessBonuses(req, res, next) {
  try {
    const { referenceDate } = req.body || {};
    const timestamp = referenceDate ? new Date(referenceDate) : new Date();

    if (referenceDate && Number.isNaN(timestamp.valueOf())) {
      return res.status(400).json({ error: 'Invalid referenceDate' });
    }

    const processed = await processDueTeamBonuses(timestamp);
    return res.json({
      processedCount: processed.length,
      bonusIds: processed.map((bonus) => bonus.id),
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  handleListBonuses,
  handleProcessBonuses,
};


