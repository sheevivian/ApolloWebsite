import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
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
  component: () => import('../views/Member/MemberHome.vue'),
},
{
  path: '/login',
  name: 'login',
  component: () => import('../views/Member/LoginView.vue')
},
{
  path: '/register',
  name: 'register',
  component: () => import('../views/Member/RegisterView.vue')
},
{
  path: '/member/complete-profile',
  name: 'CompleteProfile',
  component: () => import('../views/Member/CompleteProfile.vue')  // ← 改成 Member 資料夾下
},
{
  path: '/auth/callback',
  name: 'AuthCallback',
  component: () => import('@/views/Member/AuthCallbackView.vue')
},
{
  path: '/auth/line-callback',
  name: 'LineCallback',
  component: () => import('@/views/Member/LineCallbackView.vue')
},
{
  path: '/auth/facebook-callback',
  name: 'FacebookCallback',
  component: () => import('@/views/Member/FacebookCallbackView.vue')
}

  ],
})

export default router
