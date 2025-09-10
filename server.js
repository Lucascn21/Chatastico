import net from "net";
import { CONFIG } from './config.js';
import { logMessage, logServer } from './logger.js';

const clients = new Map();

const server = net.createServer((socket) => {
  console.log("Cliente conectado");

  const nickname = `${CONFIG.CLIENT.NICKNAME_PREFIX}${clients.size + 1}`;
  clients.set(socket, nickname);
  console.log(`Total clientes: ${clients.size} (${nickname})`);
  
  // Log de conexión
  logMessage(socket, nickname, CONFIG.LOGGING.CONTENT.USER_CONNECTED, CONFIG.LOGGING.TYPES.CONNECT);

  socket.on("data", (data) => {
    const message = data.toString().trim();
    const senderNickname = clients.get(socket);
    console.log(`Mensaje recibido de ${senderNickname}: ${message}`);
    
    // Log del mensaje
    logMessage(socket, senderNickname, message, CONFIG.LOGGING.TYPES.MESSAGE);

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
    
    // Log de desconexión
    logMessage(socket, nickname, CONFIG.LOGGING.CONTENT.USER_DISCONNECTED, CONFIG.LOGGING.TYPES.DISCONNECT);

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
  // Log de inicio del servidor
  logServer(CONFIG.LOGGING.CONTENT.SERVER_STARTING(CONFIG.NETWORK.PORT), CONFIG.LOGGING.TYPES.SERVER_START);
});

// Manejar cierre limpio del servidor
process.on('SIGINT', () => {
  console.log('\n👋 Cerrando servidor...');
  logServer(CONFIG.LOGGING.CONTENT.SERVER_STOPPING_SIGINT, CONFIG.LOGGING.TYPES.SERVER_STOP);
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n👋 Cerrando servidor...');
  logServer(CONFIG.LOGGING.CONTENT.SERVER_STOPPING_SIGTERM, CONFIG.LOGGING.TYPES.SERVER_STOP);
  process.exit(0);
});
