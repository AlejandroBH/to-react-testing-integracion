const { sequelize } = require("../database.cjs");

async function withTransaction(callback) {
  const transaction = await sequelize.transaction();

  try {
    await callback(transaction);
    await transaction.rollback();
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

module.exports = { withTransaction };
