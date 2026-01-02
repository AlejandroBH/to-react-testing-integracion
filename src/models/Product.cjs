const { DataTypes } = require("sequelize");
const { sequelize } = require("../database.cjs");

const Product = sequelize.define("Product", {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notEmpty: { msg: "El nombre del producto es obligatorio" },
    },
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    validate: {
      min: { args: [0], msg: "El precio debe ser mayor o igual a 0" },
    },
  },
  stock: {
    type: DataTypes.INTEGER,
    allowNull: false,
    defaultValue: 0,
    validate: {
      min: { args: [0], msg: "El stock no puede ser negativo" },
    },
  },
});

module.exports = Product;
