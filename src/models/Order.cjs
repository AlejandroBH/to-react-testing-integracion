const { DataTypes } = require("sequelize");
const { sequelize } = require("../database.cjs");

const Order = sequelize.define("Order", {
  total: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    defaultValue: 0.0,
  },
  status: {
    type: DataTypes.ENUM("pending", "completed", "cancelled"),
    defaultValue: "pending",
    allowNull: false,
  },
});

module.exports = Order;
