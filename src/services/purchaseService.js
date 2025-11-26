const knex = require('../db/knex');
const ApiError = require('../utils/apiError');
const { getUserById, getUplineFromUser } = require('./userService');
const { getProductById } = require('./productService');
const {
  createDirectBonus,
  scheduleTeamBonusesForUpline,
} = require('./bonusService');

async function createPurchase({ userId, productId }) {
  if (!userId || !productId) {
    throw new ApiError(400, 'userId and productId are required');
  }

  return knex.transaction(async (trx) => {
    const user = await getUserById(userId, trx);
    if (!user) {
      throw new ApiError(404, 'User not found');
    }

    const product = await getProductById(productId, trx);
    const packagePrice = Number(product.price);

    const [purchase] = await trx('purchases')
      .insert({
        user_id: user.id,
        product_id: product.id,
        price: packagePrice,
      })
      .returning('*');

    let directBonus = null;
    if (user.parent_id) {
      directBonus = await createDirectBonus(
        {
          purchaseId: purchase.id,
          userId: user.parent_id,
          packagePrice,
        },
        trx,
      );
    }

    const upline = await getUplineFromUser(user, trx);
    const teamBonuses = await scheduleTeamBonusesForUpline(
      {
        purchaseId: purchase.id,
        upline,
        packagePrice,
      },
      trx,
    );

    return {
      purchase,
      directBonus,
      teamBonuses,
    };
  });
}

module.exports = {
  createPurchase,
};


