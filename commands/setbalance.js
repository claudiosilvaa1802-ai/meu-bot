import { SlashCommandBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName('setbalance')
    .setDescription('Define o saldo de um utilizador (Apenas owner)')
    .addUserOption(o => o.setName('utilizador').setDescription('Utilizador alvo').setRequired(true))
    .addIntegerOption(o => o.setName('quantia').setDescription('Quantia em euros').setRequired(true)),

  async execute(interaction, client) {
    try {
      const userId = interaction.user.id;
      if (userId !== process.env.OWNER_ID) {
        return interaction.reply({ content: '🚫 Apenas o owner pode usar este comando.', ephemeral: true });
      }

      const target = interaction.options.getUser('utilizador');
      const amount = interaction.options.getInteger('quantia');
      const db = client.db;

      db.run(
        'INSERT INTO users(id,balance) VALUES(?,?) ON CONFLICT(id) DO UPDATE SET balance=?',
        [target.id, amount, amount],
        function(err) {
          if (err) {
            console.error("ERRO /setbalance:", err);
            return interaction.reply({ content: '❌ Erro na base de dados.', ephemeral: true });
          }

          db.run(
            'INSERT INTO transactions(user_from,user_to,amount,reason) VALUES(?,?,?,?)',
            [process.env.OWNER_ID, target.id, amount, 'setbalance_by_owner']
          );

          return interaction.reply({ content: `✅ Saldo de ${target.username} definido para ${client.helpers.CURRENCY}${amount}.`, ephemeral: false });
        }
      );

    } catch (err) {
      console.error("ERRO /setbalance (catch):", err);
      return interaction.reply({ content: '❌ Erro interno.', ephemeral: true });
    }
  }
};
