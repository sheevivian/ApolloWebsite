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
router.beforeEach(async (to, from, next) => {
  const token = localStorage.getItem('token')

  // 需要登入的頁面
  if (to.meta.requiresAuth && !token) {
    alert('請先登入才能訪問此頁面！')
    return next({ name: 'login', query: { redirect: to.fullPath } })
  }

  // 如果有 token，但要驗證是否過期
  if (token) {
    try {
      const res = await fetch('https://localhost:7231/api/Auth/ValidateToken', {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (!res.ok) {
        console.warn('Token 無效或過期')
        localStorage.removeItem('token')
        localStorage.removeItem('user')
        if (to.meta.requiresAuth) {
          alert('登入憑證已失效，請重新登入')
          return next('/login')
        }
      }
    } catch {
      console.error('伺服器驗證 token 時發生錯誤')
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      if (to.meta.requiresAuth) {
        return next('/login')
      }
    }
  }

  // 防止已登入的使用者訪問登入頁
  if (to.name === 'login' && token) {
    return next({ name: 'member' })
  }

  next()
})

export default router
