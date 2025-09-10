import net from "net";

const PORT = 3000;
const clients = new Set();

const server = net.createServer((socket) => {
  console.log("Cliente conectado");

  clients.add(socket);
  console.dir(socket);
  console.log(`Total clientes: ${clients.size}`);

  socket.on("data", (data) => {
    const message = data.toString().trim();
    console.log(`Mensaje recibido: ${message}`);

    clients.forEach((client) => {
      if (client !== socket && !client.destroyed) {
        try {
          client.write(message + "\n");
        } catch (err) {
          console.log("Error enviando a cliente:", err.message);
          clients.delete(client);
        }
      }
    });
  });

  socket.on("close", () => {
    console.log("Cliente desconectado");
    clients.delete(socket);
    console.log(`Total clientes: ${clients.size}`);
  });

  socket.on("error", (err) => {
    console.log("Error del cliente:", err.code || err.message);
    clients.delete(socket);
  });
});

server.listen(PORT, () => {
  console.log(`Servidor escuchando en puerto ${PORT}`);
});
