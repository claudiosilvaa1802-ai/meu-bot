import { SlashCommandBuilder } from "discord.js";
import { isAdmin } from "../utils/isAdmin.js";

export default {
  data: new SlashCommandBuilder()
    .setName('unban')
    .setDescription('Remove ban (owner+admins)')
    .addUserOption(o => o.setName('utilizador').setDescription('Utilizador alvo').setRequired(true)),
  async execute(interaction, client) {
    const invoker = interaction.user.id;
    if (!isAdmin(invoker)) { await interaction.reply({ content:'🚫 Não tens permissão.', ephemeral: true }); return; }
    const target = interaction.options.getUser('utilizador');
    const db = client.db;
    db.run('DELETE FROM bans WHERE id=?', [target.id], function(err){
      if (err) { console.error(err); interaction.reply({ content:'Erro DB', ephemeral: true }); return; }
      interaction.reply({ content: `✅ ${target.username} foi desbanido.`, ephemeral: false });
    });
  }
};
