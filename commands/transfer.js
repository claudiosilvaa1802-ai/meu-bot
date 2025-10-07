import { SlashCommandBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName('transfer')
    .setDescription('Transferir euros para outro jogador')
    .addUserOption(o => o.setName('para').setDescription('Destinatário').setRequired(true))
    .addIntegerOption(o => o.setName('quantia').setDescription('Quantia').setRequired(true)),

  async execute(interaction, client) {
    const fromId = interaction.user.id;
    const toUser = interaction.options.getUser('para');
    const amount = interaction.options.getInteger('quantia');
    const db = client.db;

    if (amount <= 0) return interaction.reply({ content:'Quantia inválida.', ephemeral:true });

    db.get('SELECT balance FROM users WHERE id=?', [fromId], (err,row)=>{
      if (err){ console.error(err); return interaction.reply({ content:'Erro DB', ephemeral:true }); }
      const fromBal = row ? row.balance : 0;
      if (fromBal < amount) return interaction.reply({ content:'💸 Saldo insuficiente.', ephemeral:true });

      db.run('UPDATE users SET balance=balance-? WHERE id=?', [amount, fromId], function(err){
        if (err){ console.error(err); return interaction.reply({ content:'Erro DB', ephemeral:true }); }
        db.run('INSERT INTO users(id,balance) VALUES(?,?) ON CONFLICT(id) DO NOTHING', [toUser.id,0], ()=>{
          db.run('UPDATE users SET balance=balance+? WHERE id=?', [amount, toUser.id], ()=>{
            db.run('INSERT INTO transactions(user_from,user_to,amount,reason) VALUES(?,?,?,?)', [fromId, toUser.id, amount, 'transfer']);
            return interaction.reply({ content:`✅ Transferido ${client.helpers.CURRENCY}${amount} para ${toUser.username}.`, ephemeral:true });
          });
        });
      });
    });
  }
};
