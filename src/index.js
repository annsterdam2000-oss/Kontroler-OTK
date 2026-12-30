import 'dotenv/config';
import { readdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { Client, Collection, Events, GatewayIntentBits } from 'discord.js';
import './database/index.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const commandsPath = join(__dirname, 'commands');
const client = new Client({ intents: [GatewayIntentBits.Guilds] });

if (!process.env.DISCORD_TOKEN) {
  throw new Error('DISCORD_TOKEN не задан. Проверьте файл .env.');
}

client.commands = new Collection();

const commandFiles = (await readdir(commandsPath)).filter((file) => file.endsWith('.js'));
for (const file of commandFiles) {
  const command = await import(`./commands/${file}`);
  if (!command.data?.name || typeof command.execute !== 'function') {
    console.warn(`Команда ${file} пропущена: отсутствует data или execute.`);
    continue;
  }
  client.commands.set(command.data.name, command);
}

client.once(Events.ClientReady, (readyClient) => {
  console.log(`Контролёр ОТК запущен: ${readyClient.user.tag}`);
  console.log(`Загружено команд: ${client.commands.size}`);
});

client.on(Events.InteractionCreate, async (interaction) => {
  if (!interaction.isChatInputCommand()) return;
  const command = client.commands.get(interaction.commandName);
  if (!command) return;

  try {
    await command.execute(interaction);
  } catch (error) {
    console.error(`Ошибка команды /${interaction.commandName}:`, error);
    const payload = {
      content: 'Не удалось выполнить команду. Ошибка записана в журнал.',
      ephemeral: true,
    };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(payload);
    } else {
      await interaction.reply(payload);
    }
  }
});

client.login(process.env.DISCORD_TOKEN);
