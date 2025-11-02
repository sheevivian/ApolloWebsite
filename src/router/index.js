import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: "/",
      name: "home",
      component: HomeView,
    },
    {
      path: "/shop",
      name: "shop",
      component: () => import('../views/shop/ShopView.vue'),
    },
    {
      path: '/aboutus',
      name: 'aboutus',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/AboutUs.vue'),
    },
    {
      path: '/guide/about',
      name: 'guideabout',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/guide/GuideAbout.vue'),
    },
    {
      path: '/star/staronline',
      name: 'staronline',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/star/StarOnline.vue'),
    },
    {
      path: '/guide/transport',
      name: 'guidetransport',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/guide/GuideTransport.vue'),
    },
    {
      path: '/guide/time',
      name: 'guidetime',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/guide/GuideTime.vue'),
    },
    {
      path: '/guide/rules',
      name: 'guiderules',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/guide/GuideRules.vue'),
    },
    {
      path: '/guide/ticket',
      name: 'guideticket',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/guide/GuideTicket.vue'),
    },
    {
      path: '/guide',
      name: 'guide',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/guide/GuideView.vue'),
    },
    {// 活動總覽
      path: '/show/event',
      name: 'event',
      component: () => import('../views/show/EventView.vue'),
    },

    {// 活動篩選結果
      path: '/show/event/event-filter',
      name: 'event-filter',
      component: () => import('../views/show/EventFilterView.vue'),
    },
    {// 過往活動總覽
      path: '/show/event/event-past',
      name: 'event-past',
      component: () => import('../views/show/PastEventsView.vue'),
    },
    {// 活動詳情頁
      path: '/show/event/:no',
      name: 'event-detail',
      component: () => import('../views/show/EventDetailView.vue'),
      props: true,
    },
    {// 報名頁（純填資料）
      path: '/show/event/registration/:no',
      name: 'registration',
      component: () => import('../views/show/RegistrationView.vue'),
      props: true,
    },
    {// 報名成功頁
      path: '/registration/:no/success',
      name: 'registration-success',
      component: () => import('../views/show/RegistrationSuccessView.vue'),
      props: true,
    },

    {// 我的活動
      path: '/me/events',
      name: 'my-events',
      component: () => import('../views/show/MyEventsView.vue'),
    },
    {
      path: '/show',
      name: 'show',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/show/ShowView.vue'),
    },
    {
      path: '/star',
      name: 'star',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/star/StarView.vue'),
    },
    {
      path: '/service',
      name: 'service',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/service/ServiceView.vue'),
    },
    {
      path: '/star/forecast',
      name: 'starforecast',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/star/StarForecast.vue'),
    },
    {
      path: '/member',
      name: 'member',
      component: () => import('../views/Member/MemberHome.vue'), // 新增這頁
    },
    { path: '/login', component: () => import('@/views/Member/LoginView.vue') }

  ],
});

export default router
