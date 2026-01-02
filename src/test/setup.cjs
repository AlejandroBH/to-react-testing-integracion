// test/setup.js
const { sequelize } = require("../database.cjs");

beforeAll(async () => {
  await sequelize.sync({ force: true });
}, 60000);
afterAll(async () => {
  await sequelize.close();
});

beforeEach(async () => {
  const models = Object.values(sequelize.models);
  for (const model of models) {
    await model.destroy({ where: {}, truncate: true });
  }
});
