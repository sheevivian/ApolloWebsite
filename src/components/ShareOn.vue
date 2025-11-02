<!--
 這個元件提供 Facebook, Line, Threads, X-Twitter 和複製連結等社群媒體分享功能，
 並支援滾動浮動顯示。

 【【【如果要修改分享內文，請複製，不要用引用】】】
  1.引入方式
  請確保在你的 Vue 檔案的 <script setup> 中正確引入：
  import ShareOn from "@/components/ShareOn.vue"; //假設路徑

  2.Props (傳入參數)
  為了讓元件通用於活動、商品或其他任何頁面，它接受以下兩個參數：
  title：String	（要分享的內容標題。會顯示在社群媒體的分享訊息中）
  url：String	（要分享的完整連結。若留空，元件會自動使用當前頁面的 URL（window.location.href））。

  3.注意事項
  *CSS 樣式： 元件的樣式 (.m-shareMedia 相關樣式) 已內建在 ShareOn.vue 中，不需再將相關 CSS 寫入父元件。
  *滾動效果： 分享按鈕組件會在頁面向下滾動超過 100px 時自動浮現，並在滾回頂部時隱藏。

-->


<template>
  <div class="m-shareMedia">
    <span class="m-shareMedia__title">分 享</span>
    <div class="m-shareMedia__list">
      <a href="javascript:void(0);" @click="share('facebook')" class="m-shareMedia__item">
        <span class="-none">facebook</span>
        <i class="fa-brands fa-facebook-f"></i>
      </a>
      <a href="javascript:void(0);" @click="share('line')" class="m-shareMedia__item">
        <span class="-none">LINE</span>
        <i class="fa-brands fa-line"></i>
      </a>
      <a href="javascript:void(0);" @click="share('threads')" class="m-shareMedia__item">
        <span class="-none">Threads</span>
        <i class="fa-brands fa-threads"></i>
      </a>
      <a href="javascript:void(0);" @click="share('twitter')" class="m-shareMedia__item">
        <span class="-none">X-twitter</span>
        <i class="fa-brands fa-x-twitter"></i>
      </a>
      <a href="javascript:void(0);" @click="share('copylink')" class="m-shareMedia__item">
        <span class="-none">複製連結</span>
        <i class="fa-solid fa-link"></i>
      </a>
    </div>
  </div>
</template>

<script setup>
import { onMounted, onBeforeUnmount } from 'vue';

const props = defineProps({
  /** 要分享的內容標題 (例如：活動名稱、商品名稱) */
  title: {
    type: String,
    default: '精彩內容不容錯過！',
  },
  /** 要分享的 URL 連結 (預設為目前頁面 URL) */
  url: {
    type: String,
    default: '',
  },
});

// 分享功能
function share(platform) {
  // 取得要分享的標題和 URL，如果 props.url 為空，則使用當前頁面 URL
  const shareTitle = props.title;
  const shareUrl = props.url || window.location.href;

  let shareText = '';
  let finalShareUrl = '';

  // 統一的預設訊息，用於在沒有特定產品/活動背景時使用
  const defaultText = `【${shareTitle}】這個內容超棒的！快來看看：${shareUrl}`;

  switch (platform) {
    case 'facebook':
      // Facebook官方設定都沒辦法設定文字QQ
      shareText = shareTitle;
      finalShareUrl = `http://www.facebook.com/sharer.php?u=${encodeURIComponent(shareUrl)}`;
      break;

    case 'threads':
      shareText = `推薦你看這個：${shareTitle}！\n\n[連結] ${shareUrl}`;
      finalShareUrl = `https://www.threads.net/intent/post?text=${encodeURIComponent(shareText)}`;
      break;

    case 'line':
      shareText = `分享一個很棒的內容：${shareTitle}`;
      finalShareUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
      break;

    case 'twitter': {
      shareText = `超讚內容推薦！【${shareTitle}】#好物分享 #網站推薦`;
      finalShareUrl = `https://twitter.com/intent/tweet?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent(shareText)}`;
      break;
    }

    case 'copylink':
      if (navigator.clipboard) {
        navigator.clipboard.writeText(shareUrl)
          .then(() => {
            alert('連結已複製到剪貼簿！');
          })
          .catch(err => {
            console.error('複製失敗:', err);
            alert('複製失敗，請手動複製連結。');
          });
      } else {
        // Fallback for older browsers
        prompt("請按 Ctrl+C / Cmd+C 複製連結:", shareUrl);
      }
      return;
  }

  // 所有需要開新視窗的平台
  if (finalShareUrl) {
    window.open(finalShareUrl, '_blank', 'width=600,height=400,resizable=yes');
  }
}

// 滾動事件處理
const handleScroll = () => {
  const scrollThreshold = 100;
  const shareMediaElement = document.querySelector('.m-shareMedia');

  if (shareMediaElement) {
    if (window.scrollY > scrollThreshold) {
      shareMediaElement.classList.add('is-visible');
    } else {
      shareMediaElement.classList.remove('is-visible');
    }
  }
};

onMounted(() => {
  window.addEventListener('scroll', handleScroll);
  handleScroll();
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', handleScroll);
});
</script>

<style scoped>

.m-shareMedia {
  position: fixed;
  left: 120px;
  top: 50%;
  transform: translateY(-50%);
  z-index: 1000;
  visibility: hidden;
  opacity: 0;
  flex-direction: column;
  padding: 10px 0;
  transition: opacity 0.3s ease-in-out, visibility 0.3s;
}

.m-shareMedia.is-visible {
  opacity: 1;
  visibility: visible;
}

.m-shareMedia__title {
  writing-mode: vertical-rl;
  transform-origin: top left;
  position: absolute;
  top: 0;
  left: 14px;
  font-size: 23px;
  color: #fff;
  white-space: nowrap;
}

.m-shareMedia__list {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 60px;
}

.m-shareMedia__item {
  display: flex;
  justify-content: center;
  align-items: center;
  width: 60px;
  height: 60px;
  border-radius: 50%;
  background-color: #ffffff;
  color: #733DB1;
  text-decoration: none;
  font-size: 20px;
  transition: background-color 0.3s, color 0.3s;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.2);
}

.m-shareMedia__item:hover {
  border: 1px solid transparent;
  background-color: #733DB1;
  color: white;
}

.m-shareMedia__item:hover i {
  color: #fff
}

.-none {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

/* 響應式調整 */
@media (max-width: 991px) {
  .m-shareMedia {
    left: 10px;
  }

  .m-shareMedia__title {
    font-size: 20px;
    right: 5px;
  }

  .m-shareMedia__item {
    width: 40px;
    height: 40px;
    font-size: 16px;
  }
}
</style>
