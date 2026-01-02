const { DataTypes } = require("sequelize");
const { sequelize } = require("../database.cjs");

const Payment = sequelize.define("Payment", {
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
  },
  status: {
    type: DataTypes.ENUM("success", "failed"),
    allowNull: false,
  },
});

module.exports = Payment;
