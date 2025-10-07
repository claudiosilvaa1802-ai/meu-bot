import { SlashCommandBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName('daily')
    .setDescription('Reclama o pagamento diário'),

  async execute(interaction, client) {
    const userId = interaction.user.id;
    const db = client.db;
    const DAILY = 100; // euros
    const now = Math.floor(Date.now() / 1000);

    db.get('SELECT last_daily, balance FROM users WHERE id=?', [userId], (err, row) => {
      if (err) {
        console.error("ERRO /daily:", err);
        return interaction.reply({ content: '❌ Erro interno.', ephemeral: true });
      }

      const last = row ? row.last_daily : 0;

      if (now - last < 24 * 3600) {
        return interaction.reply({ content:'⏳ Já reclamaste hoje. Volta amanhã.', ephemeral: true });
      }

      const newBal = (row ? row.balance : 0) + DAILY;

      db.run(
        'INSERT INTO users(id,balance,last_daily) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET balance=?, last_daily=?',
        [userId, newBal, now, newBal, now],
        function(err) {
          if (err) {
            console.error("ERRO /daily insert:", err);
            return interaction.reply({ content: '❌ Erro interno.', ephemeral: true });
          }

          db.run(
            'INSERT INTO transactions(user_from,user_to,amount,reason) VALUES(?,?,?,?)',
            [null, userId, DAILY, 'daily']
          );

          return interaction.reply({ content: `✅ Recebeste ${client.helpers.CURRENCY}${DAILY} como daily.`, ephemeral: true });
        }
      );
    });
  }
};
