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
      path: "/shop/cart",
      name: "shopCart",
      component: () => import("../views/shop/ShoppingCart.vue"),
    },
    {
      path: "/shop",
      name: "shop",
      component: () => import("../views/shop/ShopView.vue"),
    },
    {
      path: "/forum",
      name: "forum",
      component: () => import("../views/ForumView.vue"),
    },
    {
      path: "/shop/search", // 動態路由參數
      name: "shop-search",
      component: () => import("../views/shop/ShopSearch.vue"),
      props: true, // ✅ 讓 route 參數以 props 傳入 component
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
      path: "/new",
      name: "new",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/NewPage.vue"),
    },
    {
      path: "/new/:id",
      name: "newdetail",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/NewDetail.vue"),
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
      // 活動總覽
      path: "/show/event",
      name: "event",
      component: () => import("../views/show/EventView.vue"),
    },

    {
      // 活動篩選結果
      path: "/show/event/event-filter",
      name: "event-filter",
      component: () => import("../views/show/EventFilterView.vue"),
    },
    {
      // 過往活動總覽
      path: "/show/event/event-past",
      name: "event-past",
      component: () => import("../views/show/PastEventsView.vue"),
    },
    {
      // 活動詳情頁
      path: "/show/event/:no",
      name: "event-detail",
      component: () => import("../views/show/EventDetailView.vue"),
      props: true,
    },
    {
      // 報名頁（純填資料）
      path: "/show/event/registration/:no",
      name: "registration",
      component: () => import("../views/show/RegistrationView.vue"),
      props: true,
    },
    {
      // 報名成功頁
      path: "/registration/:no/success",
      name: "registration-success",
      component: () => import("../views/show/RegistrationSuccessView.vue"),
      props: true,
    },

    {
      // 我的活動
      path: "/me/events",
      name: "my-events",
      component: () => import("../views/show/MyEventsView.vue"),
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
      path: "/show/exhibition",
      name: "show-exhibition",
      component: () => import("../views/show/ExhibitionView.vue"),
    },
    {
      path: "/ticket/quickBook",
      name: "ticket-quickBook",
      component: () => import("../views/show/ExhibitionTicket.vue"),
    },
    {
      path: "/ticket/:id",
      name: "ticket-detail",
      component: () => import("../views/show/ExhibitionBooking.vue"),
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
      path: "/star/knowledge",
      name: "starknowledge",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/star/StarKnowledge.vue"),
    },
    {
      path: "/star/knowledge/:id",
      name: "starknowledgeDetail",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/star/StarKnowledgeDetail.vue"),
      props: true, // 讓 id 可以自動傳入 props
    },
    {
      path: "/star/starmap",
      name: "starstarmap",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/star/StarStarmap.vue"),
    },
    {
      path: "/star/starmap/:id",
      name: "StarDetail",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/star/StarStarmapDetail.vue"),
      props: true, // 讓 id 可以自動傳入 props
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
      path: "/shop/checkout",
      name: "shopCheckout",
      component: () => import("../views/shop/CheckOut.vue"),
    },
    {
      path: "/shop/paydone",
      name: "shopPaydone",
      component: () => import("../views/shop/PayDone.vue"),
    },
    {
      path: "/shop/ordercheck",
      name: "shopOrderCheck",
      component: () => import("../views/shop/OrderCheck.vue"),
    },
    {
      path: "/service/faq",
      name: "servicefaq",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/service/ServiceFaq.vue"),
    },
    {
      path: "/service/lostinfo",
      name: "servicelostinfo",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/service/ServiceLostinfo.vue"),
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
      component: () => import("../views/Member/MemberHome.vue"),
    },
    {
      path: "/login",
      name: "login",
      component: () => import("../views/Member/LoginView.vue"),
    },
    {
      path: "/register",
      name: "register",
      component: () => import("../views/Member/RegisterView.vue"),
    },
    {
      path: "/member/profile",
      component: () => import("@/views/Member/MemberProfile.vue"),
    },
    {
      path: "/member/showpass",
      component: () => import("@/views/Member/MemberShowPass.vue"),
    },
    {
      path: "/auth/google-callback",
      name: "GoogleCallback",
      component: () => import("@/views/Member/GoogleCallbackView.vue"),
    },
    {
      path: "/auth/line-callback",
      name: "LineCallback",
      component: () => import("@/views/Member/LineCallbackView.vue"),
    },
    {
      path: "/auth/facebook-callback",
      name: "FacebookCallback",
      component: () => import("@/views/Member/FacebookCallbackView.vue"),
    },
  ],
});

export default router
