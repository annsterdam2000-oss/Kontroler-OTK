import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { listWarnings } from '../database/index.js';

export const data = new SlashCommandBuilder()
  .setName('warnings')
  .setDescription('Посмотреть предупреждения участника.')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
  .addUserOption((option) => option.setName('участник').setDescription('Чью историю показать').setRequired(true));

export async function execute(interaction) {
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageMessages)) {
    return interaction.reply({ content: 'Недостаточно прав: требуется «Управление сообщениями».', ephemeral: true });
  }
  const user = interaction.options.getUser('участник', true);
  const { total, entries } = listWarnings(interaction.guildId, user.id, 10);
  if (total === 0) {
    return interaction.reply({ content: `У <@${user.id}> нет зарегистрированных предупреждений.`, ephemeral: true });
  }

  const lines = entries.map((entry) =>
    `**№${entry.id}** — ${entry.reason}\nМодератор: <@${entry.moderator_id}> · ${entry.created_at} UTC`,
  );
  await interaction.reply({
    content: `**История предупреждений: <@${user.id}>**\nВсего: ${total}\n\n${lines.join('\n\n')}`,
    ephemeral: true,
    allowedMentions: { parse: [] },
  });
}
