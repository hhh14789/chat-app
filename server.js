const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server);

const PORT = process.env.PORT || 3000;

// 设置静态文件目录
app.use(express.static(path.join(__dirname, 'public')));

// 存储在线用户
const users = new Map();

io.on('connection', (socket) => {
    console.log('新用户连接');

    // 用户加入
    socket.on('join', (username) => {
        users.set(socket.id, username);
        socket.broadcast.emit('user joined', username);
        io.emit('update users', Array.from(users.values()));
        console.log(`${username} 加入了聊天室`);
    });

    // 接收并广播消息
    socket.on('chat message', (msg) => {
        const username = users.get(socket.id);
        io.emit('chat message', {
            username: username,
            message: msg,
            time: new Date().toLocaleTimeString('zh-CN', {hour: '2-digit', minute:'2-digit'})
        });
    });

    // 用户断开连接
    socket.on('disconnect', () => {
        const username = users.get(socket.id);
        if (username) {
            users.delete(socket.id);
            socket.broadcast.emit('user left', username);
            io.emit('update users', Array.from(users.values()));
            console.log(`${username} 离开了聊天室`);
        }
    });
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`服务器运行在 http://localhost:${PORT}`);
    console.log(`局域网访问地址：http://你的IP:${PORT}`);
});