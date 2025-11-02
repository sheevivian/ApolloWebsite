<script>
import { defineComponent } from 'vue'
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'

export default defineComponent({
  name: 'CalendarWeek',
  components: { FullCalendar },
  props: {
    events: {
      type: Array,
      default: () => []
    }
  },
  data() {
    return {
      calendarOptions: {
        plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
        headerToolbar: {
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay'
        },
        buttonText: {
          today: "今天",
          month: "月",
          week: "週",
          day: "日"
        },
        events: [],   // ← 初始化先空
        initialView: 'dayGridMonth',
        locale:'zh-tw',
        dayMaxEvents: true,
        weekends: true,
        dayCellContent: (arg) => arg.dayNumberText.replace('日',''),
        // 🔹 限制日期範圍
        validRange: () => {
          const now = new Date();
          const start = new Date(now.getFullYear(), now.getMonth(), 1); // 當月第一天
          const end = new Date(now.getFullYear(), now.getMonth() + 4, 1); // 三個月後的最後一天
          return { start, end };
        },
      },
      currentEvents: [],
    }
  },
  watch: {
    events: {
      handler(newEvents) {
        // 父元件傳下來的 events 更新時，同步到 calendarOptions.events
        this.calendarOptions.events = newEvents
      },
      deep: true,
      immediate: true
    }
  }
})
</script>

<template>
  <div class='demo-app'>
    <div class='demo-app-main'>
      <FullCalendar
        class='demo-app-calendar'
        :options='calendarOptions'
      >
        <template v-slot:eventContent='arg'>
          <div class="event-content">
            <b>{{ arg.timeText }}</b>
            <span class="event-title">{{ arg.event.title }}</span>
          </div>
        </template>
      </FullCalendar>
    </div>
  </div>
</template>

<style lang='css'>
/* 針對事件外層容器加圓角 */
.fc-event, .fc-event .fc-event-main {
  border-radius: 15px !important;  /* 強制圓角 */
  overflow: hidden;                /* 避免文字超出邊框 */
}

.event-content {
  display: flex;
  flex-direction: column; /* 垂直排列時間和標題 */
  align-items: center;    /* 水平置中 */
  justify-content: center;
  width: 100%;
}

.event-title {
  font-size: 12px;       /* 調整字體大小 */
  color: white;          /* 依需求調整顏色 */
}

b { /* used for event dates/times */
  margin-right: 3px;
}

.demo-app-main {
  padding: 1em;
  background-color: #383838a4;
  border-radius: 15px;
}

.fc-toolbar-title{
  color: #ffa500;
  font-size: 25px !important;
  font-weight: 600;
}

.fc-theme-standard .fc-scrollgrid{
  border-top: 1px solid rgb(185, 184, 184);   /* 上邊線 */
  border-left: 1px solid rgb(185, 184, 184);  /* 左邊線 */
  border-right: none;          /* 右邊線移除 */
  border-bottom: none;         /* 下邊線移除 */
}

.fc-scrollgrid th, .fc-scrollgrid td{
  border: 1px solid rgb(185, 184, 184);
}

.fc-col-header-cell-cushion, .fc-daygrid-day-number{
  color: #FFFFFF;
  text-decoration: none !important;
}

.fc-button{
  background-color: #ffa500 !important;
  border-color: #ffa500 !important;
}

.fc-button:hover{
  background-color: #ffa600c0 !important;
  border-color: #ffa600c0 !important;
}

.fc .fc-button-primary:not(:disabled).fc-button-active, .fc .fc-button-primary:not(:disabled):active{
  background-color: #ffa600c0 !important;
  border-color: #ffa600c0 !important;
}

.fc .fc-button {
  padding: 0.25em 0.5em;
}

.fc-popover, .fc-popover-header{
  border-radius: 15px;
}

.fc-popover-header{
  color: black;
  padding: 3px 10px !important;
}

.fc-daygrid-more-link{
  color: #ffa500;
}
</style>
