var express = require("express");
var router = express.Router();

router.get("/events", (req, res) => {
  // 设置 SSE 响应头200
  res.writeHead(200, {
    "Content-Type": "text/event-stream",
    "Cache-Control": "no-cache",
    Connection: "keep-alive",
    "Access-Control-Allow-Origin": "*",
  });

  // 获取请求参数
  const { eventType = "message", interval = 2000 } = req.query;
  console.log("SSE 连接参数:", req.query);

  // 发送初始连接确认消息
  res.write(
    `data: ${JSON.stringify({
      type: "connected",
      timestamp: new Date().toISOString(),
      eventType: eventType,
    })}\n\n`
  );

  // 定时发送数据
  const intervalId = setInterval(() => {
    const eventData = {
      type: eventType,
      timestamp: new Date().toISOString(),
      data: Math.random().toString(36).substring(7),
      count: Math.floor(Math.random() * 100),
    };
    res.write(`event: ${eventType}\n`);
    res.write(`data: ${JSON.stringify(eventData)}\n\n`);
  }, parseInt(interval));

  // 处理客户端断开连接
  req.on("close", () => {
    console.log("SSE 连接已关闭");
    clearInterval(intervalId);
  });

  // 处理连接错误
  // 处理连接错误rror', (err) => {
  req.on("error", (err) => {
    console.error("SSE 连接错误:", err);
    clearInterval(intervalId);
  });
});

module.exports = router;
