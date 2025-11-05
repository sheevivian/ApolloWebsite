<script setup>
  import { ref, onMounted } from 'vue';
  import { useRoute } from "vue-router";
  import TicketCalendar from '../../components/TicketCalendar.vue';

  const baseAddress = 'https://localhost:7231';
  const route = useRoute();
  const id = route.params.id;
  const ticket = ref([]);

  // 取得 API
  const fetchTicketDetail = async () => {
    try {
      const response = await fetch(`${ baseAddress }/api/Tickets/${ id }`);
      if (!response.ok) throw new Error('API 取得失敗');
      const data = await response.json();
      ticket.value = data; // 將資料存入 ref
    } catch (error) {
      console.error(error);
    }
  };

  // 日期格式化
  function formatDate(DateStr) {
      // 保持不變
      if (!DateStr) return '';
      const d = new Date(DateStr);
      const days = ['日','一','二','三','四','五','六'];
      return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')} (${days[d.getDay()]})`;
  }

  const selectedDate = ref(null)
  function selectDate(date) {
    selectedDate.value = date
    // 在這裡打開下一步購票頁面或跳出 modal
  }

  onMounted(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    fetchTicketDetail();
  });
</script>

<template>
  <div class="bg-white" style="margin-top: 55px; padding-bottom: 30px;">
    <div class="container pt-5">
      <div class="row gap-3">
        <div class="d-flex align-items-center gap-2">
          <!-- 分類標籤 -->
          <div v-if="ticket.ticCateName" class="rounded-pill fs-6 fw-bold cateTag"
            :class="{
              'bg-primary text-white': ticket.ticCateNo === 'TICPER',
              'bg-warning text-dark': ticket.ticCateNo === 'TICPLA',
              'bg-danger text-white': ticket.ticCateNo === 'TICSPE',
              'bg-success text-white': ticket.ticCateNo === 'TICCOA',
              'bg-info text-white': ticket.ticCateNo === 'TICTHE',
            }">
            {{ ticket.ticCateName }}
          </div>
          <!-- 展覽名稱 -->
          <div class="fs-2 fw-bold text-limit-1 my-2">
            {{ ticket.ticketName }}
          </div>
        </div>
        <div class="col">
          <div style="height: 400px; overflow: hidden; display: flex; justify-content: center; align-items: center; border-radius: 16px;">
            <img :src="ticket.imageUrl" :alt="ticket.ticketName" style="width: 100%; object-fit: cover;">
          </div>
          <div class="d-flex mt-4">
            <div style="margin: 7px 0; border: 6px solid #733DB1"></div>
            <div class="fs-3 ms-2">展覽簡介</div>
          </div>
          <p class="py-2">
            {{ ticket.ticketDesc }}
          </p>

          <div class="d-flex mt-4">
            <div style="margin: 6px 0; border: 6px solid #733DB1"></div>
            <div class="fs-3 ms-2">時間及地點</div>
          </div>
          <div class="py-2">
            <template v-if="ticket.startDate">
              <div>
                展覽期間：{{ formatDate(ticket.startDate) }}~{{ formatDate(ticket.endDate) }}
              </div>
            </template>
            <div>
              場館地點：{{ ticket.location }}
            </div>
            <div style="color: #FF5449;"><i class="fa-solid fa-circle-exclamation me-1"></i>天文館營運時間請依官網公告為準。</div>
          </div>
        </div>
        <div class="col">
          <TicketCalendar :ticketNo="3" @select-date="selectDate" />
          <p v-if="selectedDate">你選擇的日期：{{ selectedDate }}</p>
        </div>
      </div>
    </div>
  </div>
</template>

<style setup>
.cateTag {
  width: fit-content;
  height: 30px;
  padding: 3px 8px;
}

.text-limit-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;   /* 顯示 1 行 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: calc(1.5em * 1); /* 固定高度為 1 行（依字體行高調整） */
  line-height: 1.5em;
}

</style>

