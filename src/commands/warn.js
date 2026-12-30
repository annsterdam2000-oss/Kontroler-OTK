import { PermissionFlagsBits, SlashCommandBuilder } from 'discord.js';
import { addWarning } from '../database/index.js';

export const data = new SlashCommandBuilder()
  .setName('warn')
  .setDescription('Выдать участнику предупреждение.')
  .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
  .addUserOption((option) => option.setName('member').setDescription('Кому выдать предупреждение').setRequired(true))
  .addStringOption((option) => option.setName('reason').setDescription('Причина предупреждения').setMaxLength(500).setRequired(true));

export async function execute(interaction) {
  if (!interaction.memberPermissions?.has(PermissionFlagsBits.ManageMessages)) {
    return interaction.reply({ content: 'Недостаточно прав: требуется «Управление сообщениями».', ephemeral: true });
  }
  const user = interaction.options.getUser('member', true);
  const reason = interaction.options.getString('reason', true).trim();
  if (user.bot) {
    return interaction.reply({ content: 'Нельзя выдать предупреждение боту.', ephemeral: true });
  }
  if (!reason) {
    return interaction.reply({ content: 'Укажите причину предупреждения.', ephemeral: true });
  }

  const id = addWarning({
    guildId: interaction.guildId,
    userId: user.id,
    moderatorId: interaction.user.id,
    reason,
  });

  await interaction.reply({
    content: `**Предупреждение №${id} зарегистрировано.**\nУчастник: <@${user.id}>\nМодератор: <@${interaction.user.id}>\nПричина: ${reason}`,
    allowedMentions: { parse: [], users: [user.id] },
  });
}
