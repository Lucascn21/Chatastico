import net from "net";
import { CONFIG } from './config.js';
import { logMessage, logServer } from './logger.js';
import { processMessage as processAIMessage } from './ai.js';

const clients = new Map();

const broadcastMessage = (nickname, message, excludeSocket = null) => {
  const fullMessage = `${nickname}: ${message}`;
  for (const [socket] of clients) {
    if (socket !== excludeSocket && !socket.destroyed) {
      socket.write(fullMessage + '\n');
    }
  }
};

const handleCommand = (socket, message, currentNickname) => {
  const parts = message.split(' ');
  const command = parts[0];
  
  switch (command) {
    case CONFIG.COMMANDS.NICK:
      const newNick = parts[1];
      if (!newNick) {
        socket.write(CONFIG.MESSAGES.NICK_INVALID + '\n');
        return;
      }
      
      clients.set(socket, newNick);
      socket.write(CONFIG.MESSAGES.NICK_CHANGED(currentNickname, newNick) + '\n');
      
      const broadcastMessage = CONFIG.MESSAGES.NICK_CHANGED_BROADCAST(currentNickname, newNick);
      for (const client of clients.keys()) {
        if (client !== socket && !client.destroyed) {
          try {
            client.write(broadcastMessage + '\n');
          } catch (err) {
            console.log(CONFIG.MESSAGES.ERROR_SENDING, err.message);
          }
        }
      }
      
      logMessage(socket, newNick, `changed from ${currentNickname}`, CONFIG.LOGGING.TYPES.COMMAND_NICK);
      break;
      
    case CONFIG.COMMANDS.LIST:
      socket.write(CONFIG.MESSAGES.USERS_ONLINE(clients.size) + '\n');
      for (const [client, nickname] of clients) {
        const isCurrentUser = client === socket ? ' (tú)' : '';
        socket.write(`  • ${nickname}${isCurrentUser}\n`);
      }
      
      logMessage(socket, currentNickname, 'requested user list', CONFIG.LOGGING.TYPES.COMMAND_LIST);
      break;
      
    case CONFIG.COMMANDS.HELP:
      socket.write(CONFIG.MESSAGES.HELP_TEXT + '\n');
      
      logMessage(socket, currentNickname, 'requested help', CONFIG.LOGGING.TYPES.COMMAND_HELP);
      break;
      
    default:
      socket.write(`❌ Comando desconocido: ${command}\n${CONFIG.MESSAGES.HELP_TEXT}\n`);
      
      logMessage(socket, currentNickname, `unknown command: ${command}`, CONFIG.LOGGING.TYPES.COMMAND_UNKNOWN);
  }
};

const server = net.createServer((socket) => {
  console.log("Cliente conectado");

  const nickname = `${CONFIG.CLIENT.NICKNAME_PREFIX}${clients.size + 1}`;
  clients.set(socket, nickname);
  console.log(`Total clientes: ${clients.size} (${nickname})`);
  
  logMessage(socket, nickname, CONFIG.LOGGING.CONTENT.USER_CONNECTED, CONFIG.LOGGING.TYPES.CONNECT);

  socket.on("data", (data) => {
    const message = data.toString().trim();
    const senderNickname = clients.get(socket);
    console.log(`Mensaje recibido de ${senderNickname}: ${message}`);
    
    if (message.startsWith(CONFIG.COMMANDS.PREFIX)) {
      handleCommand(socket, message, senderNickname);
      return;
    }
    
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
    
    // Procesar mensaje para AI
    const currentUsers = Array.from(clients.values());
    processAIMessage(message, senderNickname, currentUsers, broadcastMessage);
  });

  socket.on("close", () => {
    const nickname = clients.get(socket);
    console.log(`Cliente desconectado: ${nickname}`);
    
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
  logServer(CONFIG.LOGGING.CONTENT.SERVER_STARTING(CONFIG.NETWORK.PORT), CONFIG.LOGGING.TYPES.SERVER_START);
});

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
