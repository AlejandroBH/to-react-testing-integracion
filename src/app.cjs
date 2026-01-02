const express = require("express");
const { sequelize } = require("./database.cjs");
const User = require("./models/User.cjs");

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

const server = {
  close: () => {},
};

module.exports = { app, server };
