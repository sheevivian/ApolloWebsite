import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import Cart from '../views/shop/Cart.vue'
import CheckOut from '../views/shop/CheckOut.vue'
import PayDone from '../views/shop/PayDone.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      name: 'home',
      component: HomeView,
    },
    {
      path: '/about',
      name: 'about',
      component: () => import('../views/AboutView.vue'),
    },
    {
      path: '/cart',
      name: 'cart',
      component: Cart, // 直接引入購物車頁面
    },
    {
      path: "/shop",
      name: "shop",
      component: () => import("../views/shop/ShopView.vue"),
    },
    {
      path: "/shop/:category/:id", // 動態路由參數
      name: "shop-detail",
      component: () => import("../views/shop/ProductDetail.vue"),
      props: true, // ✅ 讓 route 參數以 props 傳入 component
    },
    {
      path: "/shop/:category", // 動態路由參數
      name: "shop-category",
      component: () => import("../views/shop/ShopCategoryView.vue"),
      props: true, // ✅ 讓 route 參數以 props 傳入 component
    },
    {
      path: "/aboutus",
      name: "aboutus",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/AboutUs.vue"),
    },
    {
      path: "/guide/about",
      name: "guideabout",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/guide/GuideAbout.vue"),
    },
    {
      path: "/star/staronline",
      name: "staronline",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/star/StarOnline.vue"),
    },
    {
      path: "/guide/transport",
      name: "guidetransport",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/guide/GuideTransport.vue"),
    },
    {
      path: "/guide/time",
      name: "guidetime",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/guide/GuideTime.vue"),
    },
    {
      path: "/guide/rules",
      name: "guiderules",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/guide/GuideRules.vue"),
    },
    {
      path: "/guide/ticket",
      name: "guideticket",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/guide/GuideTicket.vue"),
    },
    {
      path: "/guide",
      name: "guide",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/guide/GuideView.vue"),
    },
    {
      path: "/show",
      name: "show",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/show/ShowView.vue"),
    },
    {
      path: "/star",
      name: "star",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/star/StarView.vue"),
    },
    {
      path: "/service",
      name: "service",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/service/ServiceView.vue"),
    },

    {
      path: '/checkout',
      name: 'checkout',
      component: CheckOut, // 直接引入結帳頁面
    },
    {
      path: '/paydone',
      name: 'paydone',
      component: PayDone, // 直接引入付款完成頁面
    },
    {
      path: "/star/forecast",
      name: "starforecast",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/star/StarForecast.vue"),
    },
    {
      path: "/member",
      name: "member",
      component: () => import("../views/MemberHome.vue"), // 新增這頁
    },
    { path: "/login", component: () => import("@/views/LoginView.vue") },
  ],
})

export default router
