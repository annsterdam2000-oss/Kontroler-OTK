import 'dotenv/config';
import { Client, Collection, Events, GatewayIntentBits } from 'discord.js';
import { data as pingData, execute as pingExecute } from './commands/ping.js';

if (!process.env.DISCORD_TOKEN) {
  throw new Error('DISCORD_TOKEN не задан. Проверьте файл .env.');
}

const client = new Client({
  intents: [GatewayIntentBits.Guilds],
});

client.commands = new Collection();
client.commands.set(pingData.name, { data: pingData, execute: pingExecute });

client.once(Events.ClientReady, (readyClient) => {
  console.log(`Контролёр ОТК запущен: ${readyClient.user.tag}`);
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
