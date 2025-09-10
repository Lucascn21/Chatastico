import net from "net";
import { CONFIG } from './config.js';

const clients = new Map();

const server = net.createServer((socket) => {
  console.log("Cliente conectado");

  const nickname = `${CONFIG.CLIENT.NICKNAME_PREFIX}${clients.size + 1}`;
  clients.set(socket, nickname);
  console.log(`Total clientes: ${clients.size} (${nickname})`);

  socket.on("data", (data) => {
    const message = data.toString().trim();
    const senderNickname = clients.get(socket);
    console.log(`Mensaje recibido de ${senderNickname}: ${message}`);

    for (const client of clients.keys()) {
      if (client !== socket && !client.destroyed) {
        try {
          client.write(`${senderNickname}: ${message}\n`);
        } catch (err) {
          console.log("Error enviando a cliente:", err.message);
          clients.delete(client);
        }
      }
    }
  });

  socket.on("close", () => {
    const nickname = clients.get(socket);
    console.log(`Cliente desconectado: ${nickname}`);

    const disconnectMessage = CONFIG.MESSAGES.DISCONNECT_BROADCAST(nickname);
    for (const client of clients.keys()) {
      if (client !== socket && !client.destroyed) {
        try {
          client.write(disconnectMessage + "\n");
        } catch (err) {
          console.log(CONFIG.MESSAGES.ERROR_SENDING, err.message);
        }
      }
    }

    clients.delete(socket);
    console.log(`Total clientes: ${clients.size}`);
  });

  socket.on("error", (err) => {
    const nickname = clients.get(socket);
    console.log(`Error del cliente ${nickname}:`, err.code || err.message);
  });
});

server.listen(CONFIG.NETWORK.PORT, () => {
  console.log(`Servidor escuchando en puerto ${CONFIG.NETWORK.PORT}`);
});
