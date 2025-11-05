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

      path: '/new',
      name: 'new',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/NewPage.vue'),
    },
    {
      path: '/new/:id',
      name: 'newdetail',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/NewDetail.vue'),
    },
    {
      path: '/guide/about',
      name: 'guideabout',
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
      path: "/show",
      name: "show",
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/show/ShowView.vue"),
    },
    {
      path: "/show/exhibition",
      name: "showexhibition",
      component: () => import("../views/show/ExhibitionView.vue"), // 新增這頁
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
      path: '/star/knowledge',
      name: 'starknowledge',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/star/StarKnowledge.vue'),
    },
    {
      path: '/star/knowledge/:id',
      name: 'starknowledgeDetail',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/star/StarKnowledgeDetail.vue'),
      props: true, // 讓 id 可以自動傳入 props
    },
    {
      path: '/star/starmap',
      name: 'starstarmap',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/star/StarStarmap.vue'),
    },
    {
      path: '/star/starmap/:id',
      name: 'StarDetail',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/star/StarStarmapDetail.vue'),
      props: true, // 讓 id 可以自動傳入 props
    },
    {
      path: '/service',
      name: 'service',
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
      path: '/service/faq',
      name: 'servicefaq',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/service/ServiceFaq.vue'),
    },
    {
      path: '/service/lostinfo',
      name: 'servicelostinfo',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import('../views/service/ServiceLostinfo.vue'),
    },
    {
      path: '/star/forecast',
      name: 'starforecast',
      // route level code-splitting
      // this generates a separate chunk (About.[hash].js) for this route
      // which is lazy-loaded when the route is visited.
      component: () => import("../views/star/StarForecast.vue"),
    },
    {
      path: '/member',
      name: 'member',
      component: () => import('../views/Member/MemberHome.vue'),
      // ⭐️ 標記：需要登入
      meta: { requiresAuth: true }
    },
{
      path: '/login',
      name: 'login',
      // 替換成您新的合併組件檔案路徑
      component: () => import('../views/Member/LoginRegisterView.vue')
    },
{
      path: '/member/profile',
      name: 'memberProfile', // 建議補上 name
       component: () => import('@/views/Member/MemberProfile.vue'),
      // ✅ 放在路由物件內部
       meta: { requiresAuth: true }
     },
    {
      path: '/auth/google-callback',
      name: 'GoogleCallback',
      component: () => import('@/views/Member/GoogleCallbackView.vue')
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
    },
    { path: '/forgot-password',
      redirect: '/login' },
    {
    path: '/reset-password',
    name: 'ResetPassword',
    // ⚠️ 請確保 'member' 是 'Member'
    component: () => import('../views/Member/ResetPasswordView.vue')
    },  ],
    });

// ... (const router = createRouter({ routes: [...] }) 定義在上面) ...

// ===========================================
// 🛡️ 全局導航守衛 (Global Navigation Guard)
// ===========================================
router.beforeEach((to, from, next) => {
  // 檢查 localStorage 中是否有 token
  const isAuthenticated = localStorage.getItem('token')

  // 1. 檢查目標路由是否需要登入 (requiresAuth: true)
  if (to.meta.requiresAuth) {
    // 如果需要登入，但用戶未登入
    if (!isAuthenticated) {
      // 導向到登入頁面
      alert('請先登入才能訪問此頁面！');
      // 將用戶重定向到登入頁，並將目標路徑作為查詢參數 (query) 傳遞
      // 這樣登入成功後，可以自動跳回原本想去的頁面
      next({
        name: 'login',
        query: { redirect: to.fullPath }
      })
    } else {
      // 如果需要登入，且用戶已登入
      next() // 繼續導航
    }
  } else {
    // 2. 檢查目標路由是否是登入頁 (如果已登入，則不允許再次訪問登入頁)
    if (to.name === 'login' && isAuthenticated) {
        // 如果已經登入，導向到會員主頁 (MemberHome)
        next({ name: 'member' })
    } else {
        // 其他不需要登入的公開頁面
        next() // 確保 always call next()
    }
  }
})

export default router
