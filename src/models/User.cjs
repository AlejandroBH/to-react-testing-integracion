const { DataTypes } = require("sequelize");
const { sequelize } = require("../database.cjs");

const User = sequelize.define("User", {
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: {
      notNull: { msg: "El nombre es obligatorio" },
      notEmpty: { msg: "El nombre es obligatorio" },
    },
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: {
      notNull: { msg: "El email es obligatorio" },
      notEmpty: { msg: "El email es obligatorio" },
      isEmail: { msg: "El email no es válido" },
    },
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
  },
});

module.exports = User;
