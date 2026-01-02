const request = require("supertest");
const { app } = require("../../app.cjs");
const { sequelize } = require("../../database.cjs");
const User = require("../../models/User.cjs");
const Product = require("../../models/Product.cjs");
const Order = require("../../models/Order.cjs");

describe("Pruebas de Integración de E-commerce", () => {
  let user;
  let product;

  beforeEach(async () => {
    user = await User.create({
      name: "Usuario de Prueba",
      email: "test@example.com",
      password: "password123",
    });

    product = await Product.create({
      name: "Producto de Prueba",
      price: 100.0,
      stock: 10,
    });
  });

  describe("POST /products", () => {
    it("debería crear un nuevo producto", async () => {
      const res = await request(app).post("/products").send({
        name: "Nuevo Producto",
        price: 50.0,
        stock: 20,
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.name).toBe("Nuevo Producto");

      const dbProduct = await Product.findByPk(res.body.id);
      expect(dbProduct).not.toBeNull();
    });

    it("debería retornar 400 para datos inválidos de producto", async () => {
      const res = await request(app).post("/products").send({
        name: "",
        price: -10,
        stock: -5,
      });

      expect(res.statusCode).toBe(400);
    });
  });

  describe("POST /orders", () => {
    it("debería crear una orden y reducir el stock", async () => {
      const res = await request(app)
        .post("/orders")
        .send({
          userId: user.id,
          items: [{ productId: product.id, quantity: 2 }],
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.status).toBe("pending");
      expect(parseFloat(res.body.total)).toBe(200.0);

      const updatedProduct = await Product.findByPk(product.id);
      expect(updatedProduct.stock).toBe(8);

      const order = await Order.findByPk(res.body.id, {
        include: ["OrderItems"],
      });
      expect(order.OrderItems).toHaveLength(1);
    });

    it("debería fallar si el stock es insuficiente", async () => {
      const res = await request(app)
        .post("/orders")
        .send({
          userId: user.id,
          items: [{ productId: product.id, quantity: 15 }],
        });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toContain("Stock insuficiente");

      const updatedProduct = await Product.findByPk(product.id);
      expect(updatedProduct.stock).toBe(10);
    });

    it("debería revertir la transacción en caso de fallo", async () => {
      const res = await request(app)
        .post("/orders")
        .send({
          userId: 9999,
          items: [{ productId: product.id, quantity: 1 }],
        });

      expect(res.statusCode).toBe(404);
    });
  });

  describe("POST /payments", () => {
    let order;

    beforeEach(async () => {
      order = await Order.create({
        userId: user.id,
        total: 200.0,
        status: "pending",
      });
    });

    it("debería procesar el pago exitosamente", async () => {
      const res = await request(app).post("/payments").send({
        orderId: order.id,
        amount: 200.0,
      });

      expect(res.statusCode).toBe(201);
      expect(res.body.status).toBe("success");

      const updatedOrder = await Order.findByPk(order.id);
      expect(updatedOrder.status).toBe("completed");
    });

    it("debería rechazar un monto de pago incorrecto", async () => {
      const res = await request(app).post("/payments").send({
        orderId: order.id,
        amount: 50.0,
      });

      expect(res.statusCode).toBe(400);
      expect(res.body.error).toBe("Monto de pago incorrecto");

      const updatedOrder = await Order.findByPk(order.id);
      expect(updatedOrder.status).toBe("pending");
    });
  });
});
