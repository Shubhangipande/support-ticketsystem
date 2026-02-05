const express = require("express");
const app = express();
const cors = require("cors");
const mysql = require("mysql2");

app.use(express.json());
app.use(cors());

const db = mysql.createConnection({
  host: "ciacloud.in",
  user: "tpuser",
  password: "%TGBbgt5",
  database: "tpdb",
}); 