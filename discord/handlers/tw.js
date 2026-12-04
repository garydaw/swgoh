
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  StringSelectMenuBuilder,
  MessageFlags
} from 'discord.js';

import { apiRequest } from '../api.js';


export async function handleTWInteraction(interaction) {

   try {

    // ==========================================
    // Territory Wars
    // ==========================================

    if (
      interaction.isChatInputCommand() &&
      interaction.commandName === 'tw_counter'
    ) {

      await interaction.deferReply({
        flags: MessageFlags.Ephemeral
      });

      await getCountersFromAPI(interaction, 0);

      return true;
    }

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'tw_counter_select'
    ) {

      await interaction.deferReply({
        flags: MessageFlags.Ephemeral
      });

      const selectedCounter = interaction.values[0];

      if (selectedCounter.startsWith('OTHER_')) {
        const page = Number(selectedCounter.split('_')[1]);

        await getCountersFromAPI(interaction, page);
      } else {

        await getCharacterCounter(interaction, selectedCounter);
      }

      return true;
    }

    if (interaction.isButton()) {

        if (interaction.customId === 'publish_tw_counter') {

            const embed = interaction.message.embeds[0];

            await interaction.channel.send({
                embeds: [EmbedBuilder.from(embed)]
            });

            await interaction.update({
                content: '✅ Counter published to the channel.',
                embeds: [],
                components: []
            });

            return;
        }
    }
    

    } catch (error) {

    console.error('TW interaction error:', error);

    const errorMessage = {
      content: 'Sorry, something went wrong retrieving the TW information.',
      components: []
    };

    try {
      if (interaction.deferred || interaction.replied) {
        await interaction.editReply(errorMessage);
      } else {
        await interaction.reply({
          ...errorMessage,
          flags: MessageFlags.Ephemeral
        });
      }
    } catch (replyError) {
      console.error('Could not send TW error response:', replyError);
    }

    return true;
  }

  return false;
}

async function getCountersFromAPI(interaction, page) {
  const counters = await apiRequest(`/tw/counter?page=${page}`);

  await showTWCounterSelectMenu(interaction, counters);
}

async function getCharacterCounter(interaction, baseId) {
    const counter = await apiRequest(`/tw/counter/${baseId}`);

    const description = counter.counter.replace(/^#{1,6}\s*/gm, '');

    const embed = new EmbedBuilder()
        .setTitle(`${counter.character_name} TW Counter`)
        .setDescription(description)
        .setColor(0x00AE86);

    const button = new ButtonBuilder()
        .setCustomId('publish_tw_counter')
        .setLabel('Make Public')
        .setStyle(ButtonStyle.Success)
        .setEmoji('📢');

    const row = new ActionRowBuilder()
        .addComponents(button);

    await interaction.editReply({
        embeds: [embed],
        components: [row]
    });
}

async function showTWCounterSelectMenu(interaction, counters) {

  const selectMenu = new StringSelectMenuBuilder()
      .setCustomId(`tw_counter_select`)
      .setPlaceholder('Select a Character TW Counter')
      .addOptions(
        counters
          .map(counter => ({
            label: `${counter.character_name}`,
            value: String(counter.base_id),
          }))
      );

    const row = new ActionRowBuilder()
      .addComponents(selectMenu);

    await interaction.editReply({
      content: 'Which counter would you like?',
      components: [row]
    });
}