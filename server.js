import net from "net";

const PORT = 3000;
const clients = new Map();

const server = net.createServer((socket) => {
  console.log("Cliente conectado");

  const nickname = `Cliente${clients.size + 1}`;
  clients.set(socket, nickname);
  console.log(`Total clientes: ${clients.size} (${nickname})`);

  socket.on("data", (data) => {
    const message = data.toString().trim();
    const senderNickname = clients.get(socket);
    console.log(`Mensaje recibido de ${senderNickname}: ${message}`);

    clients.forEach((nickname, client) => {
      if (client !== socket && !client.destroyed) {
        try {
          client.write(`${senderNickname}: ${message}\n`);
        } catch (err) {
          console.log("Error enviando a cliente:", err.message);
          clients.delete(client);
        }
      }
    });
  });

  socket.on("close", () => {
    const nickname = clients.get(socket);
    console.log(`Cliente desconectado: ${nickname}`);
    clients.delete(socket);
    console.log(`Total clientes: ${clients.size}`);
  });

  socket.on("error", (err) => {
    const nickname = clients.get(socket);
    console.log(`Error del cliente ${nickname}:`, err.code || err.message);
  });
});

server.listen(PORT, () => {
  console.log(`Servidor escuchando en puerto ${PORT}`);
});
