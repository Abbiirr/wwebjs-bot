const qrcode = require("qrcode-terminal");
const readline = require("readline");
const { Client, LocalAuth } = require("whatsapp-web.js");

const client = new Client({
  authStrategy: new LocalAuth(),
});

client.on("qr", (qr) => {
  qrcode.generate(qr, { small: true });
});

client.once("ready", () => {
  console.log("Client is ready!");
  console.log("\nCommands:");
  console.log("  Terminal: +8801234567890 Your message here");
  console.log("  WhatsApp: !ping | !send +8801234567890 message\n");

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  rl.on("line", async (input) => {
    const trimmed = input.trim();
    if (!trimmed) return;

    const parts = trimmed.split(" ");
    const targetNumber = parts[0].replace(/^\+/, "");
    const message = parts.slice(1).join(" ");

    if (!targetNumber || !message) {
      console.log("Usage: +8801234567890 Your message here");
      return;
    }

    try {
      const chatId = targetNumber + "@c.us";
      const sentMsg = await client.sendMessage(chatId, message);
      console.log(`Sent to +${targetNumber}: "${message}"`);
    } catch (error) {
      console.error("Failed:", error.message);
    }
  });
});

client.on("message", async (msg) => {
  // !send command - send message to another number
  if (msg.body.startsWith("!send ")) {
    const parts = msg.body.slice(6).trim().split(" ");
    const targetNumber = parts[0].replace(/^\+/, "");
    const message = parts.slice(1).join(" ") || "Test message";

    try {
      const chatId = targetNumber + "@c.us";
      await client.sendMessage(chatId, message);
      await msg.reply(`Sent to +${targetNumber}`);
    } catch (error) {
      await msg.reply(`Failed: ${error.message}`);
    }
    return;
  }

  // !ping command - simple health check
  if (msg.body === "!ping") {
    await msg.reply("pong");
  }
});

client.initialize();
