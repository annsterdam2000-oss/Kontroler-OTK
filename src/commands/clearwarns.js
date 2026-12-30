import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { clearWarnings } from '../database/index.js';

export const data = new SlashCommandBuilder()
  .setName('clearwarns')
  .setDescription('Очистить историю предупреждений участника.')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
  .addUserOption((option) => option.setName('участник').setDescription('Чью историю очистить').setRequired(true));

export async function execute(interaction) {
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageMessages)) {
    return interaction.reply({ content: 'Недостаточно прав: требуется «Управление сообщениями».', ephemeral: true });
  }
  const user = interaction.options.getUser('участник', true);
  const deleted = clearWarnings(interaction.guildId, user.id);
  await interaction.reply({
    content: deleted
      ? `История <@${user.id}> очищена. Удалено записей: ${deleted}.`
      : `У <@${user.id}> нет предупреждений для удаления.`,
    ephemeral: true,
    allowedMentions: { parse: [] },
  });
}
