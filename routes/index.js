var express = require("express");
var router = express.Router();

/* GET home page. */
router.get("/", function (req, res, next) {
  res.render("index", { title: "Express" });
});

// 测试sse页面
router.get("/test/sse", function (req, res, next) {
  res.render("sse", { title: "TestSSE" });
});

// 测试websocket页面
router.get("/test/ws", function (req, res, next) {
  res.render("ws", { title: "TestWS" });
});

module.exports = router;
