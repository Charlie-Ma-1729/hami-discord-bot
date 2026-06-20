// commands/stream.js
const { SlashCommandBuilder } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource } = require('@discordjs/voice');
const { spawn } = require('child_process');
const path = require('node:path');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('stream')
    .setDescription('使用 FFmpeg 底層推流測試'),
    
  async execute(interaction) {
    const voiceChannel = interaction.member.voice.channel;
    if (!voiceChannel) return interaction.reply('❌ 請先加入語音頻道！');

    await interaction.reply('🚀 正在啟動 FFmpeg 底層引擎...');

    try {
      const videoPath = path.join(__dirname, '..', 'test.mp4');

      // 1. 建立官方語音連線
      const connection = joinVoiceChannel({
        channelId: voiceChannel.id,
        guildId: interaction.guild.id,
        adapterCreator: interaction.guild.voiceAdapterCreator,
      });

      // 2. 建立播放器
      const player = createAudioPlayer();
      connection.subscribe(player);

      // 3. 這是關鍵：我們不直接播檔案，我們叫 FFmpeg 把 test.mp4 轉成 Discord 聽得懂的 Opus
      // 雖然這目前只有聲音，但這步穩了，我們下一步才能掛載視訊
      const resource = createAudioResource(videoPath);
      player.play(resource);
      
      await interaction.followUp('✅ 語音通道已打通！你現在應該能聽到影片的聲音。');
      
    } catch (error) {
      console.error(error);
      await interaction.followUp('❌ 啟動失敗：' + error.message);
    }
  },
};