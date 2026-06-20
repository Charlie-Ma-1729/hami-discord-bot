// index.js
require('dotenv').config();
const fs = require('node:fs');
const path = require('node:path');
const { Client, Collection, GatewayIntentBits } = require('discord.js');

// 初始化機器人，這裡我們先把語音頻道的權限也開好，為之後推流做準備
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates // 允許機器人取得語音頻道的狀態
  ],
});

// 建立一個 Collection (類似進階版 Map) 來存放我們的斜線指令
client.commands = new Collection();

// 自動掃描並讀取 commands 資料夾裡的所有 .js 檔案
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const filePath = path.join(commandsPath, file);
  const command = require(filePath);
  
  // 檢查檔案是否包含 data 和 execute 屬性，確保指令格式正確
  if ('data' in command && 'execute' in command) {
    client.commands.set(command.data.name, command);
  } else {
    console.log(`[警告] 位於 ${filePath} 的指令檔案格式不正確，已略過。`);
  }
}

// 機器人開機完成的事件
client.once('clientReady', () => {
  console.log(`🤖 機器人 ${client.user.tag} 已經成功上線，準備接收斜線指令！`);
});

// 監聽使用者的各種互動 (包含斜線指令、按鈕等)
client.on('interactionCreate', async interaction => {
  // 如果這個互動不是斜線指令，我們就先不管它
  if (!interaction.isChatInputCommand()) return;

  // 根據使用者輸入的指令名稱，從我們剛剛建立的 Collection 中找出對應的程式碼
  const command = interaction.client.commands.get(interaction.commandName);

  if (!command) {
    console.error(`找不到指令 /${interaction.commandName}。`);
    return;
  }

  try {
    // 執行該指令檔案裡的 execute() 函數，並把 interaction 傳進去
    await command.execute(interaction);
  } catch (error) {
    console.error(`執行 /${interaction.commandName} 時發生錯誤:`, error);
    // 友善的錯誤提示
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp({ content: '執行指令時發生錯誤！', ephemeral: true });
    } else {
      await interaction.reply({ content: '執行指令時發生錯誤！', ephemeral: true });
    }
  }
});

// 啟動機器人！
client.login(process.env.DISCORD_TOKEN);