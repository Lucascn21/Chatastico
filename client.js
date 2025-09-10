import net from "net";
import readline from "readline";
import { CONFIG } from './config.js';

const client = net.createConnection(CONFIG.NETWORK.PORT, CONFIG.NETWORK.HOST);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

client.on("connect", () => {
  console.log(CONFIG.MESSAGES.CONNECTED);
  console.log(CONFIG.MESSAGES.PROMPT_INFO + '\n');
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

  if (message === CONFIG.CLIENT.EXIT_COMMAND) {
    console.log(CONFIG.MESSAGES.DISCONNECTING);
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
  console.log(CONFIG.MESSAGES.ERROR_CONNECTION, err.message);
  rl.close();
});

client.on("close", () => {
  console.log(CONFIG.MESSAGES.DISCONNECTED);
  rl.close();
  process.exit(0);
});
