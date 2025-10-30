const { defineConfig } = require('@vue/cli-service')
module.exports = defineConfig({
  transpileDependencies: true,
  pages: {
    index: {
      entry: 'src/main.js',           // 頁面入口
      template: 'public/index.html',  // HTML模板
      filename: 'index.html',         // 打包後檔名
      title: '阿波羅天文台',                  // 頁面標題
    },
  },
})
