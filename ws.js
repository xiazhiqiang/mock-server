const url = require("url");
const wsRoutes = require("./routes/ws");

const clients = new Map(); // 存储连接的客户端

function wsConnect(ws, req) {
  // console.log("WebSocket 连接建立:", req.url);
  // ws.send("连接成功");

  // 生成唯一的客户端 ID
  const clientId = Date.now() + "-" + Math.random().toString(36).substr(2, 9);
  // 存储客户端连接
  clients.set(clientId, ws);

  console.log(`新的 WebSocket 连接建立: ${clientId}`);
  console.log(`当前活跃连接数: ${clients.size}`);

  // 发送连接确认消息
  ws.send(
    JSON.stringify({
      type: "connected",
      clientId,
      timestamp: new Date().toISOString(),
      message: "WebSocket connection established successfully",
    })
  );

  // 处理收到的消息
  ws.on("message", (message) => {
    try {
      let data;
      // 处理不同的消息格式
      if (Buffer.isBuffer(message)) {
        data = JSON.parse(message.toString());
      } else if (typeof message === "string") {
        data = JSON.parse(message);
      } else {
        data = message;
      }

      console.log(`收到客户端 ${clientId} 的消息:`, data);

      if (data && data.type === "broadcast") {
        // 广播消息
        clients.forEach((client, id) => {
          // 确保客户端连接是开放的dyState === WebSocket.OPEN && id !== 当前的clientId) {
          if (client.readyState === WebSocket.OPEN && id !== clientId) {
            try {
              client.send(JSON.stringify(message));
            } catch (error) {
              console.error(`向客户端 ${clientId} 发送广播消息失败:`, error);
              // 如果发送失败，可以从客户端列表中移除Id);
              clients.delete(id);
            }
          }
        });
        // 确认消息已广播ON.stringify({
        ws.send(
          JSON.stringify({
            type: "broadcast_confirmed",
            message: data.message,
            recipients: clients.size - 1,
            timestamp: new Date().toISOString(),
          })
        );
      } else if (data && data.type === "get_clients") {
        // 返回客户端列表
        ws.send(
          JSON.stringify({
            type: "clients_list",
            totalClients: clients.size,
            yourId: clientId,
            timestamp: new Date().toISOString(),
          })
        );
      } else {
        // 根据路径选择处理函数
        const parsedUrl = url.parse(req.url, true);
        const handleMessage = wsRoutes[parsedUrl.pathname];
        if (handleMessage) {
          handleMessage(ws, req, data, {
            clientId,
            pathname: parsedUrl.pathname,
          });
        } else {
          ws.send(
            JSON.stringify({
              type: "error",
              clientId,
              message: `Unsupported path: ${parsedUrl.pathname}`,
              timestamp: new Date().toISOString(),
            })
          );
        }
      }
    } catch (error) {
      console.error(`处理客户端 ${clientId} 的消息时出错:`, error);
      ws.send(
        JSON.stringify({
          type: "error",
          message: "Invalid JSON format",
          timestamp: new Date().toISOString(),
        })
      );
    }
  });

  // 处理客户端关闭连接
  ws.on("close", (code, reason) => {
    console.log(
      `客户端 ${clientId} 关闭连接，关闭码: ${code}, 原因: ${reason}`
    );
    clients.delete(clientId);
    console.log(`剩余连接数: ${clients.size}`);
  });

  ws.on("error", (error) => {
    console.error(`客户端 ${clientId} WebSocket 错误:`, error);
    clients.delete(clientId);
  });
}

module.exports = {
  wsConnect,
};
