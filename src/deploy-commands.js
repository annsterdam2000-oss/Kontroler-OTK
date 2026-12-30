import 'dotenv/config';
import { REST, Routes } from 'discord.js';
import { data as pingData } from './commands/ping.js';

const { DISCORD_TOKEN, CLIENT_ID, GUILD_ID } = process.env;

if (!DISCORD_TOKEN || !CLIENT_ID || !GUILD_ID) {
  throw new Error('Для регистрации команд задайте DISCORD_TOKEN, CLIENT_ID и GUILD_ID в .env.');
}

const rest = new REST({ version: '10' }).setToken(DISCORD_TOKEN);

try {
  await rest.put(
    Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
    { body: [pingData.toJSON()] },
  );

  console.log('Slash-команды успешно зарегистрированы.');
} catch (error) {
  console.error('Не удалось зарегистрировать slash-команды:', error);
  process.exitCode = 1;
}
