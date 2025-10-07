import { SlashCommandBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName('balance')
    .setDescription('Mostra o teu saldo'),

  async execute(interaction, client) {
    const userId = interaction.user.id;
    const db = client.db;

    db.get('SELECT balance FROM users WHERE id=?', [userId], (err, row) => {
      if (err) {
        console.error("ERRO /balance:", err);
        return interaction.reply({ content: '❌ Erro interno.', ephemeral: true });
      }

      const bal = row ? row.balance : 0;
      return interaction.reply({ content: `💰 Saldo de ${client.helpers.CURRENCY}${bal}`, ephemeral: true });
    });
  }
};
