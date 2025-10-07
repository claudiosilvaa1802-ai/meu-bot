import { SlashCommandBuilder } from "discord.js";
import { isAdmin } from "../utils/isAdmin.js";

export default {
  data: new SlashCommandBuilder()
    .setName('ban')
    .setDescription('Ban a um jogador (owner+admins)')
    .addUserOption(o => o.setName('utilizador').setDescription('Utilizador alvo').setRequired(true))
    .addStringOption(o => o.setName('motivo').setDescription('Motivo')),
  async execute(interaction, client) {
    const invoker = interaction.user.id;
    if (!isAdmin(invoker)) { await interaction.reply({ content: '🚫 Não tens permissão.', ephemeral: true }); return; }
    const target = interaction.options.getUser('utilizador');
    const reason = interaction.options.getString('motivo') || 'Sem motivo';
    const db = client.db;
    db.run('INSERT OR REPLACE INTO bans(id,reason) VALUES(?,?)', [target.id, reason], function(err){
      if (err) { console.error(err); interaction.reply({ content:'Erro DB', ephemeral: true }); return; }
      interaction.reply({ content: `✅ ${target.username} banido. Motivo: ${reason}`, ephemeral: false });
    });
  }
};
