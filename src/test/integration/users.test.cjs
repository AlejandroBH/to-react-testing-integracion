const request = require("supertest");
const { app, server } = require("../../app.cjs");
const { sequelize } = require("../../database.cjs");

beforeAll(async () => {
  await sequelize.sync({ force: true });
});

afterAll(async () => {
  if (server && server.close) await server.close();
});

describe("POST /users", () => {
  test("crea usuario correctamente", async () => {
    const userData = {
      name: "Juan Pérez",
      email: "juan@test.com",
      password: "password123",
    };

    const response = await request(app)
      .post("/users")
      .send(userData)
      .expect(201);

    expect(response.body).toHaveProperty("id");
    expect(response.body.name).toBe(userData.name);
    expect(response.body.email).toBe(userData.email);
    expect(response.body).not.toHaveProperty("password");
  });

  test("valida campos requeridos", async () => {
    const response = await request(app).post("/users").send({}).expect(400);

    expect(response.body.errors).toContain("El nombre es obligatorio");
    expect(response.body.errors).toContain("El email es obligatorio");
  });

  test("previene emails duplicados", async () => {
    await request(app)
      .post("/users")
      .send({ name: "Juan", email: "juan@test.com", password: "pass" })
      .expect(201);

    const response = await request(app)
      .post("/users")
      .send({ name: "Pedro", email: "juan@test.com", password: "pass" })
      .expect(409);

    expect(response.body.error).toMatch(/email.*existe/i);
  });
});
