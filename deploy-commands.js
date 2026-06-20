// deploy-commands.js
require('dotenv').config();
const { REST, Routes } = require('discord.js');
const fs = require('node:fs');
const path = require('node:path');

const CLIENT_ID = '1480195782291361945'; 
const GUILD_ID = '1306244174185627788'; // <--- 新增這行

const commands = [];
const commandsPath = path.join(__dirname, 'commands');
const commandFiles = fs.readdirSync(commandsPath).filter(file => file.endsWith('.js'));

for (const file of commandFiles) {
  const command = require(path.join(commandsPath, file));
  if ('data' in command && 'execute' in command) {
    commands.push(command.data.toJSON());
  }
}

const rest = new REST().setToken(process.env.DISCORD_TOKEN);

(async () => {
  try {
    console.log(`開始刷新 ${commands.length} 個伺服器專屬 (/) 指令...`);

    // 改用 applicationGuildCommands，這樣指令會瞬間更新！
    const data = await rest.put(
      Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID), 
      { body: commands },
    );

    console.log(`✅ 成功刷新 ${data.length} 個伺服器專屬 (/) 指令！`);
  } catch (error) {
    console.error(error);
  }
})();