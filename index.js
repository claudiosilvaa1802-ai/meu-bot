import dotenv from "dotenv";
dotenv.config();

import { Client, GatewayIntentBits, Collection, REST, Routes } from "discord.js";
import fs from "fs";
import path from "path";
import sqlite3 from "sqlite3";

const dbFile = process.env.DATABASE || "economy.db";
const CURRENCY = process.env.CURRENCY || "€";

// init DB
sqlite3.verbose();
const DB = new sqlite3.Database(dbFile);
DB.serialize(() => {
  DB.run(`CREATE TABLE IF NOT EXISTS users (id TEXT PRIMARY KEY, balance INTEGER DEFAULT 0, last_daily INTEGER DEFAULT 0)`);
  DB.run(`CREATE TABLE IF NOT EXISTS transactions (id INTEGER PRIMARY KEY AUTOINCREMENT, user_from TEXT, user_to TEXT, amount INTEGER, reason TEXT, created_at INTEGER DEFAULT (strftime('%s','now')))`);
  DB.run(`CREATE TABLE IF NOT EXISTS bans (id TEXT PRIMARY KEY, reason TEXT, banned_at INTEGER DEFAULT (strftime('%s','now')))`);
});

console.log("TOKEN:", process.env.TOKEN ? "✅ LIDO" : "❌ MISSING");
console.log("OWNER_ID:", process.env.OWNER_ID);
console.log("ADMIN_IDS:", process.env.ADMIN_IDS);

const client = new Client({ intents: [GatewayIntentBits.Guilds] });
client.commands = new Collection();

// Load commands
const commandsPath = path.resolve("./commands");
if (!fs.existsSync(commandsPath)) fs.mkdirSync(commandsPath, { recursive: true });
const cmdFiles = fs.readdirSync(commandsPath).filter(f => f.endsWith(".js"));
const commandsArray = [];
for (const file of cmdFiles) {
  const { default: command } = await import(`./commands/${file}`);
  if (command?.data && command?.execute) {
    client.commands.set(command.data.name, command);
    commandsArray.push(command.data.toJSON());
    console.log(`✅ Comando carregado: ${command.data.name}`);
  } else {
    console.warn(`⚠️ Arquivo ignorado: ${file}`);
  }
}

// helper local
function isAdminLocal(userId) {
  const ownerId = process.env.OWNER_ID;
  const adminIds = process.env.ADMIN_IDS ? process.env.ADMIN_IDS.split(",") : [];
  return userId === ownerId || adminIds.includes(userId);
}

client.db = DB;
client.helpers = { CURRENCY, isAdminLocal };

client.once("ready", async () => {
  console.log(`✅ Bot ligado como ${client.user.tag}`);
  const rest = new REST({ version: "10" }).setToken(process.env.TOKEN);
  try {
    console.log("🔄 A registar (refresh) comandos no servidor...");
    await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: commandsArray });
    console.log("✅ Comandos registados com sucesso!");
  } catch (error) {
    console.error("❌ Erro ao registar comandos:", error);
  }
});

client.on("interactionCreate", async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) return;
      await command.execute(interaction, client);
      return;
    }
    if (interaction.isButton()) {
      const [action, itemId] = interaction.customId.split(":");
      if (action === "buy") {
        const shopMod = client.commands.get("shop");
        if (shopMod && shopMod.handlePurchase) {
          await shopMod.handlePurchase(interaction, client, itemId);
        } else {
          await interaction.reply({ content: "Erro ao processar compra.", ephemeral: true });
        }
      }
    }
  } catch (err) {
    console.error("❌ Erro no handler de interaction:", err);
    try {
      if (interaction.deferred || interaction.replied) {
        await interaction.followUp({ content: "⚠️ Erro interno.", ephemeral: true });
      } else {
        await interaction.reply({ content: "⚠️ Erro interno.", ephemeral: true });
      }
    } catch {}
  }
});

client.login(process.env.TOKEN);
