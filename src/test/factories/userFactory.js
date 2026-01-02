// test/factories/userFactory.js
const { User } = require("../../models");

class UserFactory {
  static async create(overrides = {}) {
    const defaults = {
      name: "Usuario Test",
      email: `test${Date.now()}@example.com`,
      password: "password123",
      role: "user",
      active: true,
    };

    return await User.create({ ...defaults, ...overrides });
  }

  static async createMany(count, overrides = {}) {
    const users = [];
    for (let i = 0; i < count; i++) {
      users.push(
        await this.create({
          ...overrides,
          email: `test${Date.now()}_${i}@example.com`,
        })
      );
    }
    return users;
  }

  static async createAdmin(overrides = {}) {
    return await this.create({ ...overrides, role: "admin" });
  }
}

module.exports = UserFactory;
