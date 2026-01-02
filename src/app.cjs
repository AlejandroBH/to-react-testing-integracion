const express = require("express");
const { sequelize } = require("./database.cjs");
const User = require("./models/User.cjs");
const Product = require("./models/Product.cjs");
const Order = require("./models/Order.cjs");
const OrderItem = require("./models/OrderItem.cjs");
const Payment = require("./models/Payment.cjs");

// Definir relaciones
User.hasMany(Order, { foreignKey: "userId" });
Order.belongsTo(User, { foreignKey: "userId" });

Order.hasMany(OrderItem, { foreignKey: "orderId" });
OrderItem.belongsTo(Order, { foreignKey: "orderId" });

Product.hasMany(OrderItem, { foreignKey: "productId" });
OrderItem.belongsTo(Product, { foreignKey: "productId" });

Order.hasOne(Payment, { foreignKey: "orderId" });
Payment.belongsTo(Order, { foreignKey: "orderId" });

const app = express();
app.use(express.json());

app.post("/users", async (req, res) => {
  try {
    const user = await User.create(req.body);
    const userJson = user.toJSON();
    delete userJson.password;
    res.status(201).json(userJson);
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      const messages = error.errors.map((e) => e.message);
      return res.status(400).json({ errors: messages });
    }
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ error: "El email ya existe" });
    }
    res.status(500).send(error.message);
  }
});

app.post("/products", async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.status(201).json(product);
  } catch (error) {
    if (error.name === "SequelizeValidationError") {
      const messages = error.errors.map((e) => e.message);
      return res.status(400).json({ errors: messages });
    }
    res.status(500).send(error.message);
  }
});

app.post("/orders", async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const { userId, items } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: "No hay productos en la orden" });
    }

    const user = await User.findByPk(userId);
    if (!user) {
      await t.rollback();
      return res.status(404).json({ error: "Usuario no encontrado" });
    }

    let total = 0;
    const orderItemsData = [];

    // Validar stock y calcular total
    for (const item of items) {
      const product = await Product.findByPk(item.productId, {
        transaction: t,
      });
      if (!product) {
        await t.rollback();
        return res
          .status(404)
          .json({ error: `Producto ${item.productId} no encontrado` });
      }

      if (product.stock < item.quantity) {
        await t.rollback();
        return res.status(400).json({
          error: `Stock insuficiente para el producto ${product.name}`,
        });
      }

      // Descontar stock
      product.stock -= item.quantity;
      await product.save({ transaction: t });

      total += parseFloat(product.price) * item.quantity;
      orderItemsData.push({
        productId: item.productId,
        quantity: item.quantity,
        price: product.price,
      });
    }

    const order = await Order.create(
      { userId, total, status: "pending" },
      { transaction: t }
    );

    for (const data of orderItemsData) {
      await OrderItem.create(
        { ...data, orderId: order.id },
        { transaction: t }
      );
    }

    await t.commit();

    // Recargar orden con items para devolver
    const resultOrder = await Order.findByPk(order.id, {
      include: [OrderItem],
    });

    res.status(201).json(resultOrder);
  } catch (error) {
    await t.rollback();
    res.status(500).send(error.message);
  }
});

app.post("/payments", async (req, res) => {
  try {
    const { orderId, amount } = req.body;
    const order = await Order.findByPk(orderId);

    if (!order) {
      return res.status(404).json({ error: "Orden no encontrada" });
    }

    if (parseFloat(amount) !== parseFloat(order.total)) {
      return res.status(400).json({ error: "Monto de pago incorrecto" });
    }

    // Simular pago exitoso
    const payment = await Payment.create({
      orderId,
      amount,
      status: "success",
    });

    order.status = "completed";
    await order.save();

    res.status(201).json(payment);
  } catch (error) {
    res.status(500).send(error.message);
  }
});

const server = {
  close: () => {},
};

module.exports = { app, server };
