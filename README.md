# mock-server

基于 Express 实现的本地 mock server，支持 http，ws，sse。

## 快速开始

```sh
npm run dev
```

## 访问

```sh
http://localhost:5000
```

## 本地测试

```sh
# http 接口
http://localhost:5000/aihub/api/v1/token_gateway/aigc/t2i/image-synthesis

# websocket 接口测试
ws://localhost:5000/test/ws

# sse 接口测试
http://localhost:5000/test/sse
```
