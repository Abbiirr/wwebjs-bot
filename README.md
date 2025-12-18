# WhatsApp Web Bot

A WhatsApp bot using [whatsapp-web.js](https://github.com/pedroslopez/whatsapp-web.js) that can send and receive messages.

## Setup

### Prerequisites

- Node.js v18+

### Installation

```bash
npm install
```

## Usage

### Start the bot

```bash
node main.js
```

1. Scan the QR code with WhatsApp (Settings → Linked Devices → Link a Device)
2. Wait for "Client is ready!"

### Send messages from terminal

Once the bot is running, type directly in the terminal:

```
+8801234567890 Hello, this is a test message
```

Format: `+<country_code><number> <message>`

### WhatsApp commands

Send these messages to the bot from another phone:

| Command                      | Description                         |
| ---------------------------- | ----------------------------------- |
| `!ping`                      | Health check - bot replies "pong"   |
| `!send +8801234567890 Hello` | Forward a message to another number |

## Files

| File              | Description                                                             |
| ----------------- | ----------------------------------------------------------------------- |
| `main.js`         | Main bot - handles incoming messages and terminal input                 |
| `send-message.js` | Standalone script to send a single message (requires bot to be stopped) |

## Limitations

- **Self-messaging does not work** - You cannot send replies to your own number (the number linked to the bot). The `!ping` command and `!send` only work when triggered from a different phone. But you can send your own number using the terminal input while the bot is running.
- Session is stored in `.wwebjs_auth/` - delete this folder to re-authenticate
- Only one client can use the session at a time
- Use `@c.us` suffix for individual chats (handled automatically)
- WhatsApp may restrict accounts using unofficial clients

## Troubleshooting

**QR code not scanning?**

- Make sure your phone has internet connection
- Try deleting `.wwebjs_auth/` and `.wwebjs_cache/` folders and restart

**Messages not delivering?**

- Ensure the target number is registered on WhatsApp
- Check if your account has been restricted by WhatsApp

**Session expired error?**

- Stop any running bot instances
- Delete `.wwebjs_auth/` folder
- Run `node main.js` and scan QR again
