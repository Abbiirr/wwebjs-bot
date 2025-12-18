const { Client, LocalAuth } = require("whatsapp-web.js");

const args = process.argv.slice(2);
const TARGET_NUMBER = args[0]?.replace(/^\+/, ""); // Remove leading + if present
const MESSAGE = args.slice(1).join(" ") || "Hello from my WhatsApp bot!";

if (!TARGET_NUMBER) {
  console.log("Usage: node send-message.js <number> [message]");
  console.log("Example: node send-message.js +8801703798394 Hello there!");
  process.exit(1);
}

const client = new Client({
  authStrategy: new LocalAuth(),
});

client.on("qr", () => {
  console.log("QR event fired - session may need re-authentication");
  console.log("Please scan the QR code or run main.js first");
});

client.on("authenticated", () => {
  console.log("Authenticated successfully");
});

client.on("loading_screen", (percent, message) => {
  console.log("Loading:", percent, message);
});

client.once("ready", async () => {
  console.log("Client is ready!");

  try {
    const chatId = TARGET_NUMBER + "@c.us";

    // Get the chat object first
    const chat = await client.getChatById(chatId);
    console.log("Chat found:", chat.name || chat.id._serialized);

    // Send via chat object
    const sentMsg = await chat.sendMessage(MESSAGE);
    console.log(`Message sent to +${TARGET_NUMBER}`);
    console.log("Message ID:", sentMsg.id.id);
    console.log("Timestamp:", new Date(sentMsg.timestamp * 1000).toLocaleString());
    console.log("Body:", sentMsg.body);
  } catch (error) {
    console.error("Failed to send message:", error.message);
  }

  await client.destroy();
  process.exit(0);
});

client.on("auth_failure", (msg) => {
  console.error("Authentication failed:", msg);
  process.exit(1);
});

console.log("Initializing client...");
client.initialize();
