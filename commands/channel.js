// commands/channel.js
const { SlashCommandBuilder } = require('discord.js');
const channels = require('../channels.js');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('channel')
    .setDescription('切換 Hami Video 頻道')
    .addStringOption(option => 
      option.setName('name')
            .setDescription('請輸入頻道名稱 (例如：TVBS、中信)')
            .setRequired(true)
    ),
    
  async execute(interaction) {
    const page = interaction.client.hamiPage;
    if (!page) {
      return interaction.reply('❌ 找不到正在執行的播放器！請先使用 `/play` 啟動。');
    }

    const keyword = interaction.options.getString('name');
    await interaction.reply(`🔍 正在搜尋頻道：「${keyword}」...`);

    let targetUrl = null;
    let targetName = null;
    
    // 搜尋邏輯：先精準，後模糊
    if (channels[keyword]) {
      targetName = keyword;
      targetUrl = channels[keyword];
    } else {
      for (const [name, url] of Object.entries(channels)) {
        if (name.includes(keyword)) {
          targetName = name;
          targetUrl = url;
          break; 
        }
      }
    }

    if (!targetUrl) {
      return interaction.followUp(`❌ 找不到包含「${keyword}」的頻道，請確認名稱是否正確。`);
    }

    try {
      // 執行轉台
      await page.goto(targetUrl);
      
      // 等待新頻道的影片元素出現
      await page.waitForSelector('video', { timeout: 15000 });
      await page.waitForTimeout(2000); 
      
      // 💡 終極解法：再次強制播放與全螢幕
      await page.evaluate(() => {
        const video = document.querySelector('video');
        if (video) {
          video.play().catch(() => {}); 
          if (video.requestFullscreen) {
            video.requestFullscreen().catch(() => {});
          } else if (video.webkitRequestFullscreen) {
            video.webkitRequestFullscreen().catch(() => {});
          }
        }
      });
      
      await interaction.followUp(`📺 已成功轉台並開始播放：**${targetName}**`);
    } catch (error) {
      console.error('轉台失敗：', error);
      await interaction.followUp('❌ 轉台時發生錯誤。');
    }
  },
};