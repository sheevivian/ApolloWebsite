<script>
import { defineComponent, ref, nextTick } from 'vue';
import FullCalendar from '@fullcalendar/vue3';
import dayGridPlugin from '@fullcalendar/daygrid';
import interactionPlugin from '@fullcalendar/interaction';

const baseAddress = "https://localhost:7231";

export default defineComponent({
  name: 'CalendarBooking',
  components: { FullCalendar },
  props: {
    ticketNo: Number
  },
  setup() {
    const calendarRef = ref(null);
    return { calendarRef };
  },
  data() {
    return {
      stockData: [],
      calendarOptions: {
        plugins: [dayGridPlugin, interactionPlugin],
        headerToolbar: { left:'prev,next', center:'title', right:'today' },
        buttonText: { today: '今天' },
        initialView: 'dayGridMonth',
        locale: 'zh-tw',
        dayMaxEvents: true,
        selectable: true,
        events: [],
        dayCellContent: (arg) => {
          const dayNumber = arg.dayNumberText.replace('日', '');
          if (arg.date.getDay() === 1)
          { // 星期一
            return '公休 ' + dayNumber;
          }
            return dayNumber;
          },
        // 限制日期範圍
        validRange: () => {
          const now = new Date();
          const start = new Date(now.getFullYear(), now.getMonth(), 1);
          const end = new Date(now.getFullYear(), now.getMonth() + 3, 0);
          return { start, end };
        },
        dateClick: this.handleDateClick,
        eventClick: (info) => {
          if (info.event.extendedProps.totalStock <= 0) {
            this.$emit('select-date', null);
            // alert('此日期票券已售完');
            return;
          }
          this.$emit('select-date', this.formatDateToISO(info.event.startStr));
        },
        // 每次切換月份或回到今天時呼叫
        datesSet: () => { this.decorateDays(); }
      }
    };
  },
  methods: {
    formatDateToISO(dateStr) {
      const d = new Date(dateStr);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${year}-${month}-${day}T00:00:00`;
    },
    // formatDateToYMD(dateStr) {
    //   const d = new Date(dateStr);
    //   const days = ['日','一','二','三','四','五','六'];
    //   return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')} (${days[d.getDay()]})`;
    // },
    async fetchStock() {
      const res = await fetch(`${baseAddress}/api/Tickets/Stocks/${this.ticketNo}`);
      const data = await res.json();
      this.stockData = data;

      const groupedStock = data.reduce((acc, item) => {
        const date = item.date.split('T')[0];
        if (!acc[date]) acc[date] = 0;
        acc[date] += item.totalStock;
        return acc;
      }, {});

      this.calendarOptions.events = Object.entries(groupedStock).map(([date, totalStock]) => ({
        title: totalStock > 0 ? '選擇此日' : '售完',
        start: date,
        backgroundColor: totalStock > 0 ? '#ffa500' : '#e74c3c',
        textColor: 'white',
        classNames: totalStock > 0 ? ['has-stock','title-style'] : ['no-stock','title-style'],
        extendedProps: { totalStock }
      }));

      nextTick(() => { this.decorateDays(); });
    },
    decorateDays() {
      document.querySelectorAll('.fc-daygrid-day').forEach(td => {
        const date = td.dataset.date;
        const event = this.calendarOptions.events.find(e => e.start === date);
        td.classList.remove('has-stock', 'no-stock');
        if (event && event.extendedProps.totalStock > 0) {
          td.classList.add('has-stock');
        } else {
          td.classList.add('no-stock');
        }
      });
    },

    handleDateClick(info) {
      const event = this.calendarOptions.events.find(e => e.start === info.dateStr);
      if (!event || event.extendedProps.totalStock <= 0) {
        this.$emit('select-date', null);
        // alert('此日期票券已售完');
        return;
      }
      this.$emit('select-date', this.formatDateToISO(info.dateStr));
    },
  },
  mounted() {
    this.fetchStock();
  }
});
</script>

<template>
  <div class="booking-calendar">
    <FullCalendar ref="calendarRef" :options="calendarOptions" />
  </div>
</template>


<style scoped>
.booking-calendar {
  background: #AE97C7;
  border-radius: 15px;
  padding: 1em;
}

/* 滑鼠移到有庫存事件變手指 */
.fc-event.clickable-event {
  cursor: pointer;
}

:deep(.fc-toolbar-title) {
  font-size: 25px !important;
  font-weight: 600;
  color: #FFFFFF;/* 白色文字 */
}

/* 🔹 讓整體格線乾淨統一，只保留內部格線 */
:deep(.fc-theme-standard .fc-scrollgrid) {
  border: 2px solid rgba(255, 255, 255, 0.5) !important;
}

/* 🔹 控制每個日期格的邊線 */
:deep(.fc-theme-standard td),
:deep(.fc-theme-standard th) {
  border: 2px solid rgba(255, 255, 255, 0.5) !important;
}

/* 🔹 移除重疊線（防止格線變粗） */
:deep(.fc-theme-standard .fc-scrollgrid-section > td),
:deep(.fc-theme-standard .fc-scrollgrid-section > th) {
  border: none !important;
}

:deep(.fc-col-header-cell-cushion),
:deep(.fc-daygrid-day-frame .fc-daygrid-day-number) {
  color: #FFFFFF;
  text-decoration: none !important;
}

/* 美化當前日期 */
:deep(.fc-day-today) {
  background-color: #CEE5F9 !important;
  color: #AE97C7 !important;
}

/* 美化當前日期 */
:deep(.fc-day-today .fc-daygrid-day-number) {
  color: #AE97C7 !important;
  font-weight: 600;
}

:deep(.fc-button) {
  background-color: #CEE5F9 !important;
  border-color: #AE97C7 !important;
  color: #AE97C7;
  font-weight: 600;
}

:deep(.fc-button:hover) {
  background-color: #bcd1e3 !important;
  border-color: #AE97C7 !important;
  color: #AE97C7;
}

:deep(.fc-button:focus),
:deep(.fc-button.fc-button-primary:focus) {
  box-shadow: none !important;
  color: #AE97C7 !important;
}

:deep(.fc .fc-button-primary:not(:disabled).fc-button-active, .fc .fc-button-primary:not(:disabled):active) {
  background-color: #ABBECF !important;
  border-color: #AE97C7 !important;
  color: #AE97C7 !important;
}

:deep(.fc-button:disabled),
:deep(.fc-button.fc-button-disabled),
:deep(.fc .fc-button-primary:disabled) {
  background-color: #E8F2FC !important;
  border-color: #AE97C7 !important;
  color: #AE97C7 !important;
  opacity: 0.8;
}

:deep(.fc .fc-button)  {
  padding: 0.25em 0.5em;
}

:deep(.fc-daygrid-day.has-stock) {
  opacity: 1;
  cursor: pointer;
  margin: 0 3px;
}

:deep(.fc-daygrid-day.has-stock:hover) {
  background-color: rgba(255, 255, 255, 0.1);
}

:deep(.fc-daygrid-day.no-stock) {
  opacity: 0.5;
  pointer-events: none;
  cursor: default;
}

:deep(.fc-event.title-style) {
  border: 1px solid #FFFFFF;
  border-radius: 50px;  /* 或 100px 看你喜歡的圓角 */
  text-align: center;
}

</style>
