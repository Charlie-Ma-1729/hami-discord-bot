// commands/play.js
const { SlashCommandBuilder } = require('discord.js');
const { chromium } = require('playwright');
const path = require('node:path');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('play')
    .setDescription('啟動 Hami Video 播放器'),
    
  async execute(interaction) {
    await interaction.reply('🎬 正在啟動 Hami Video，預設頻道：TVBS新聞台...');
    
    try {
      // 啟動瀏覽器，加入解除自動播放限制的參數
      const browser = await chromium.launch({ 
        headless: false,
        args: [
          '--autoplay-policy=no-user-gesture-required' 
        ]
      });
      
      const authPath = path.join(__dirname, '..', 'auth.json');
      const context = await browser.newContext({ storageState: authPath });
      const page = await context.newPage();
      
      // 存入全域狀態供 channel.js 使用
      interaction.client.hamiBrowser = browser;
      interaction.client.hamiPage = page;
      
      await page.goto('https://hamivideo.hinet.net/channel/OTT_LIVE_0000001560.do'); 
      
      // 等待影片元素出現
      await page.waitForSelector('video', { timeout: 15000 });
      await page.waitForTimeout(2000); // 稍微等一下緩衝
      
      // 💡 終極解法：直接在網頁內部執行 JavaScript 強制播放與全螢幕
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
      
      await interaction.followUp('✅ 播放器已開啟並進入全螢幕！你可以使用 `/channel` 來轉台了。');
      
    } catch (error) {
      console.error('啟動失敗：', error);
      await interaction.followUp('❌ 啟動失敗，請檢查終端機。');
    }
  },
};