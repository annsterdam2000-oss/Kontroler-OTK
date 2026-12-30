import { SlashCommandBuilder } from 'discord.js';

export const data = new SlashCommandBuilder()
  .setName('ping')
  .setDescription('Проверить доступность Контролёра ОТК.');

export async function execute(interaction) {
  const latency = interaction.client.ws.ping;

  await interaction.reply({
    content: `Контролёр ОТК на связи. Задержка Gateway: ${latency} мс.`,
    ephemeral: true,
  });
}
