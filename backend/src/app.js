const express = require("express");
const cookieParser = require("cookie-parser");
const postRouter = require("./routes/post.route");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(cookieParser());
app.use(express.json());

app.use("/api/post", postRouter);

module.exports = app;
