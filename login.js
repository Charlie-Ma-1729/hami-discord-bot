const { chromium } = require('playwright');

(async () => {
  console.log('🚀 啟動瀏覽器中... 請在彈出的視窗中完成 Hami Video 登入。');
  
  // headless: false 代表要顯示真實的瀏覽器視窗
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  // 導向 Hami Video 首頁
  await page.goto('https://hamivideo.hinet.net/index.do');

  console.log('----------------------------------------------------');
  console.log('⏳ 請手動點擊網頁右上角的登入，輸入手機與簡訊驗證碼。');
  console.log('⏳ 程式會在此等待 1 分鐘 (60000 毫秒) 讓你操作...');
  console.log('----------------------------------------------------');

  // 等待 1 分鐘讓你收簡訊登入
  await page.waitForTimeout(60000);

  // 時間到後，把當下的瀏覽器狀態(包含登入 Token) 存成檔案
  await context.storageState({ path: 'auth.json' });
  
  console.log('✅ 登入狀態已成功儲存至 auth.json！');
  console.log('你可以關閉終端機了。');

  await browser.close();
})();