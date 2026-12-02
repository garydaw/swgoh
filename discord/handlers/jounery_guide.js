
import {
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  StringSelectMenuBuilder,
  MessageFlags
} from 'discord.js';

import { apiRequest } from '../api.js';


export async function handleJourneyGuideInteraction(interaction) {

   try {

    // ==========================================
    // JOURNEY GUIDE
    // ==========================================

    if (
      interaction.isChatInputCommand() &&
      interaction.commandName === 'journey_guide'
    ) {

      await interaction.deferReply({
        flags: MessageFlags.Ephemeral
      });

      await getGuidesFromAPI(interaction, 0);

      return true;
    }

    if (
      interaction.isStringSelectMenu() &&
      interaction.customId === 'journey_guide_select'
    ) {

      await interaction.deferReply({
        flags: MessageFlags.Ephemeral
      });

      const selectedGuide = interaction.values[0];

      if (selectedGuide.startsWith('OTHER_')) {
        const page = Number(selectedGuide.split('_')[1]);

        await getGuidesFromAPI(interaction, page);
      } else {

        await getCharacterGuide(interaction, selectedGuide);
      }

      return true;
    }
    

    } catch (error) {

    console.error('Journey Guide interaction error:', error);

    const errorMessage = {
      content: 'Sorry, something went wrong retrieving the Journey Guide information.',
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
      console.error('Could not send ROTE error response:', replyError);
    }

    return true;
  }

  return false;
}

async function getGuidesFromAPI(interaction, page) {
  const guides = await apiRequest(`/journey_guide?page=${page}`);

  await showJourneyGuideSelectMenu(interaction, guides);
}

async function getCharacterGuide(interaction, baseId) {
  const guide = await apiRequest(`/journey_guide/${baseId}`);

  const description = guide.guide.replace(/^#{1,6}\s*/gm, '');
  const embed = new EmbedBuilder()
    .setTitle(`${guide.character_name} Journey Guide`)
    .setDescription(description)
    .setColor(0x00AE86);

  await interaction.editReply({ embeds: [embed] });
}

async function showJourneyGuideSelectMenu(interaction, guides) {

  const selectMenu = new StringSelectMenuBuilder()
      .setCustomId(`journey_guide_select`)
      .setPlaceholder('Select a Character Journey Guide')
      .addOptions(
        guides
          .map(guide => ({
            label: `${guide.character_name}`,
            value: String(guide.base_id),
          }))
      );

    const row = new ActionRowBuilder()
      .addComponents(selectMenu);

    await interaction.editReply({
      content: 'Which character would you like?',
      components: [row]
    });
}