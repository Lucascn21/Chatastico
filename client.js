import net from "net";
import readline from "readline";

const client = net.createConnection(3000, "localhost");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

client.on("connect", () => {
  console.log("🟢 Conectado al chat! Escribe mensajes:");
  console.log('(Escribe "exit" para salir)\n');
  rl.prompt();
});

client.on("data", (data) => {
  readline.clearLine(process.stdout, 0);
  readline.cursorTo(process.stdout, 0);
  console.log("📨", data.toString().trim());
  rl.prompt();
});

rl.on("line", (input) => {
  const message = input.trim();

  if (message === "exit") {
    console.log("👋 Desconectando...");
    client.end();
    rl.close();
    return;
  }

  if (message) {
    client.write(message);
  }

  rl.prompt();
});

client.on("error", (err) => {
  console.log("❌ Error:", err.message);
  rl.close();
});

client.on("close", () => {
  console.log("🔴 Cliente desconectado");
  rl.close();
  process.exit(0);
});
