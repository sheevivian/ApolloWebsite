<script>
import { defineComponent } from 'vue'
import FullCalendar from '@fullcalendar/vue3'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import { INITIAL_EVENTS } from '../event-utils'

export default defineComponent({
  components: {
    FullCalendar,
  },
  data() {
    return {
      calendarOptions: {
        plugins: [
          dayGridPlugin,
          timeGridPlugin,
          interactionPlugin // needed for dateClick
        ],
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
        views: {
          dayGridMonth: {
            titleFormat: { year: 'numeric', month: 'numeric' }
          },
          timeGridWeek: {
            titleFormat: { year: 'numeric', month: 'numeric', day: 'numeric' },
          },
          timeGridDay: {
            titleFormat: { year: 'numeric', month: 'numeric', day: 'numeric' }
          }
        },
        initialView: 'dayGridMonth',
        locale:'zh-tw',
        initialEvents: INITIAL_EVENTS, // alternatively, use the `events` setting to fetch from a feed
        dayMaxEvents: true,
        weekends: true,
        eventClick: this.handleEventClick,
        eventsSet: this.handleEvents,
        dayCellContent: function(arg) {
          return arg.dayNumberText.replace('日','');
        },
        /* you can update a remote database when these fire:
        eventAdd:
        eventChange:
        eventRemove:
        */
      },
      currentEvents: [],
    }
  },
  methods: {
    handleWeekendsToggle() {
      this.calendarOptions.weekends = !this.calendarOptions.weekends // update a property
    },
    handleEvents(events) {
      this.currentEvents = events
    },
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
          <b>{{ arg.timeText }}</b>
          <i>{{ arg.event.title }}</i>
        </template>
      </FullCalendar>
    </div>
  </div>
</template>

<style lang='css'>
b { /* used for event dates/times */
  margin-right: 3px;
}

.demo-app-main {
  padding: 1em;
  background-color: #383838;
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
