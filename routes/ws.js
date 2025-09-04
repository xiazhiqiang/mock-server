function handleChatConnection(ws, req, data, opts = {}) {
  // 根据接收到的数据类型执行不同的处理
  const dataType = data && data.type;
  switch (dataType) {
    case "ping":
      ws.send(
        JSON.stringify({
          type: "pong",
          timestamp: new Date().toISOString(),
          original: data,
        })
      );
      break;
    case "echo":
      ws.send(
        JSON.stringify({
          type: "echo_response",
          original: data,
          echoedAt: new Date().toISOString(),
        })
      );
      break;

    default:
      // 默认处理：回显消息.
      ws.send(
        JSON.stringify({
          type: "message_received",
          originalType: data.type,
          data,
          processedAt: new Date().toISOString(),
          clientId,
        })
      );
  }
}

module.exports = {
  "/ws/api/chat": handleChatConnection,
};
