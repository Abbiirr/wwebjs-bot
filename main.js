const qrcode = require("qrcode-terminal");
const readline = require("readline");
const fs = require("fs");
const path = require("path");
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
  // Handle media saving
  if (msg.hasMedia) {
    try {
      const media = await msg.downloadMedia();
      if (media) {
        // Determine folder based on mimetype
        let folder = "documents";
        if (media.mimetype.startsWith("image/")) folder = "images";
        else if (media.mimetype.startsWith("video/")) folder = "videos";
        else if (media.mimetype.startsWith("audio/")) folder = "audio";

        // Ensure folder exists
        const mediaDir = path.join(__dirname, folder);
        if (!fs.existsSync(mediaDir)) {
          fs.mkdirSync(mediaDir, { recursive: true });
        }

        // Generate filename
        const extension = media.mimetype.split("/")[1].split(";")[0];
        const filename = `${folder.slice(0, -1)}_${Date.now()}.${extension}`;
        const filepath = path.join(mediaDir, filename);

        // Save file
        fs.writeFileSync(filepath, media.data, "base64");
        console.log(`${folder} saved: ${filename}`);

        // Confirm to sender
        await msg.reply(`${folder.charAt(0).toUpperCase() + folder.slice(1, -1)} saved!`);
      }
    } catch (error) {
      console.error("Failed to save media:", error.message);
    }
  }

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
