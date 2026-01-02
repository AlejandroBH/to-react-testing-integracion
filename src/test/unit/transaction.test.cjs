const { withTransaction } = require("../helpers.cjs");
const User = require("../../models/User.cjs");

describe("Helper de Transacción", () => {
  test("ejecuta el callback dentro de una transacción", async () => {
    await withTransaction(async (transaction) => {
      const user = await User.create(
        { name: "Test Transaction", email: "trans@test.com", password: "pass" },
        { transaction }
      );

      expect(user.id).toBeDefined();
      expect(user.name).toBe("Test Transaction");
    });
  });

  test("revierte los cambios", async () => {
    let userId;
    await withTransaction(async (transaction) => {
      const user = await User.create(
        { name: "Rollback User", email: "rollback@test.com", password: "pass" },
        { transaction }
      );
      userId = user.id;
    });

    const foundUser = await User.findByPk(userId);
    expect(foundUser).toBeNull();
  });
});
