import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { clearWarnings } from '../database/index.js';

export const data = new SlashCommandBuilder()
  .setName('clearwarns')
  .setDescription('Очистить историю предупреждений участника.')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
  .addUserOption((option) => option.setName('member').setDescription('Чью историю очистить').setRequired(true))
  .addBooleanOption((option) => option.setName('confirm').setDescription('Подтвердить безвозвратную очистку истории').setRequired(true));

export async function execute(interaction) {
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageMessages)) {
    return interaction.reply({ content: 'Недостаточно прав: требуется «Управление сообщениями».', ephemeral: true });
  }
  if (!interaction.options.getBoolean('confirm', true)) {
    return interaction.reply({ content: 'Очистка отменена. Для выполнения команды установите confirm: true.', ephemeral: true });
  }
  const user = interaction.options.getUser('member', true);
  const deleted = clearWarnings(interaction.guildId, user.id);
  await interaction.reply({
    content: deleted
      ? `История <@${user.id}> очищена. Удалено записей: ${deleted}.`
      : `У <@${user.id}> нет предупреждений для удаления.`,
    ephemeral: true,
    allowedMentions: { parse: [] },
  });
}
