import fs from "fs";
import { SlashCommandBuilder, EmbedBuilder } from "discord.js";

export default {
  data: new SlashCommandBuilder()
    .setName("shop")
    .setDescription("Mostra todos os itens disponíveis na loja"),

  async execute(interaction) {
    try {
      // Carrega os itens da loja
      const items = JSON.parse(fs.readFileSync("./shop_items.json", "utf8"));

      // Divide os itens em blocos de 25 (limite de campos por embed)
      const chunks = [];
      for (let i = 0; i < items.length; i += 25) {
        chunks.push(items.slice(i, i + 25));
      }

      // Cria um embed para cada bloco
      const embeds = chunks.map((chunk, index) => {
        const embed = new EmbedBuilder()
          .setTitle(`🛒 Loja — Página ${index + 1}`)
          .setColor("Green")
          .setDescription(
            chunk.map((item) => `**${item.name}** — €${item.price}`).join("\n")
          );
        return embed;
      });

      // Envia os embeds
      await interaction.reply({ embeds, ephemeral: false });
    } catch (err) {
      console.error("Erro no comando /shop:", err);
      await interaction.reply({
        content: "⚠️ Erro interno ao carregar a loja.",
        ephemeral: true,
      });
    }
  },
};
