import 'dotenv/config';
import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { REST, Routes } from 'discord.js';

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;
if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
  throw new Error('Для регистрации команд задайте DISCORD_TOKEN, CLIENT_ID и GUILD_ID в .env.');
}

const commandsPath = join(dirname(fileURLToPath(import.meta.url)), 'commands');
const commandFiles = (await readdir(commandsPath)).filter((file) => file.endsWith('.js'));
const commands = [];

for (const file of commandFiles) {
  const command = await import(`./commands/${file}`);
  if (command.data?.toJSON) commands.push(command.data.toJSON());
}

const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);
try {
  await rest.put(Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), { body: commands });
  console.log(`Зарегистрировано команд: ${commands.length}.`);
} catch (error) {
  console.error('Не удалось зарегистрировать slash-команды:', error);
  process.exitCode = 1;
}
