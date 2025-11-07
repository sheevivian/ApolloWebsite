import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    // =========================
    // 🌍 一般頁面
    // =========================
    {
      path: "/",
      name: "home",
      component: HomeView,
    },
    {
      path: "/aboutus",
      name: "aboutus",
      component: () => import("../views/AboutUs.vue"),
    },

    // =========================
    // 🛒 商店
    // =========================
    {
      path: "/shop",
      name: "shop",
      component: () => import("../views/shop/ShopView.vue"),
    },
    {
      path: "/shop/cart",
      name: "shopCart",
      component: () => import("../views/shop/ShoppingCart.vue"),
    },
    {
      path: "/shop/search",
      name: "shop-search",
      component: () => import("../views/shop/ShopSearch.vue"),
      props: true,
    },
    {
      path: "/shop/:category",
      name: "shop-category",
      component: () => import("../views/shop/ShopCategoryView.vue"),
      props: true,
    },
    {
      path: "/shop/:category/:id",
      name: "shop-detail",
      component: () => import("../views/shop/ProductDetail.vue"),
      props: true,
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

    // =========================
    // 💬 論壇
    // =========================
    {
      path: "/forum",
      name: "forum",
      component: () => import("../views/ForumView.vue"),
    },

    // =========================
    // 📰 最新消息
    // =========================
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
      component: () => import("../views/NewDetail.vue"),
    },

    // =========================
    // 🧭 參觀指南
    // =========================
    {
      path: "/guide",
      name: "guide",
      component: () => import("../views/guide/GuideView.vue"),
    },
    {
      path: "/guide/about",
      name: "guideabout",
      component: () => import("../views/guide/GuideAbout.vue"),
    },
    {
      path: "/guide/time",
      name: "guidetime",
      component: () => import("../views/guide/GuideTime.vue"),
    },
    {
      path: "/guide/rules",
      name: "guiderules",
      component: () => import("../views/guide/GuideRules.vue"),
    },
    {
      path: "/guide/ticket",
      name: "guideticket",
      component: () => import("../views/guide/GuideTicket.vue"),
    },
    {
      path: "/guide/transport",
      name: "guidetransport",
      component: () => import("../views/guide/GuideTransport.vue"),
    },

    // =========================
    // 🌟 星象區
    // =========================
    {
      path: "/star",
      name: "star",
      component: () => import("../views/star/StarView.vue"),
    },
    {
      path: "/star/forecast",
      name: "starforecast",
      component: () => import("../views/star/StarForecast.vue"),
    },
    {
      path: "/star/staronline",
      name: "staronline",
      component: () => import("../views/star/StarOnline.vue"),
    },
    {
      path: "/star/knowledge",
      name: "starknowledge",
      component: () => import("../views/star/StarKnowledge.vue"),
    },
    {
      path: "/star/knowledge/:id",
      name: "starknowledgeDetail",
      component: () => import("../views/star/StarKnowledgeDetail.vue"),
      props: true,
    },
    {
      path: "/star/starmap",
      name: "starstarmap",
      component: () => import("../views/star/StarStarmap.vue"),
    },
    {
      path: "/star/starmap/:id",
      name: "StarDetail",
      component: () => import("../views/star/StarStarmapDetail.vue"),
      props: true,
    },

    // =========================
    // 🎭 展覽 / 活動區
    // =========================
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
      path: "/show/event",
      name: "event",
      component: () => import("../views/show/EventView.vue"),
    },
    {
      path: "/show/event/event-filter",
      name: "event-filter",
      component: () => import("../views/show/EventFilterView.vue"),
    },
    {
      path: "/show/event/event-past",
      name: "event-past",
      component: () => import("../views/show/PastEventsView.vue"),
    },
    {
      path: "/show/event/:no",
      name: "event-detail",
      component: () => import("../views/show/EventDetailView.vue"),
      props: true,
    },
    {
      path: "/show/event/registration/:no",
      name: "registration",
      component: () => import("../views/show/RegistrationView.vue"),
      props: true,
    },
    {
      path: "/registration/:no/success",
      name: "registration-success",
      component: () => import("../views/show/RegistrationSuccessView.vue"),
      props: true,
    },

    // =========================
    // 🧾 服務中心
    // =========================
    {
      path: "/service",
      name: "service",
},{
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
      path: "/service/faq",
      name: "servicefaq",
      component: () => import("../views/service/ServiceFaq.vue"),
    },
    {
      path: "/service/lostinfo",
      name: "servicelostinfo",
      component: () => import("../views/service/ServiceLostinfo.vue"),
    },

    // =========================
    // 👤 會員中心（使用巢狀 Layout）
    // =========================
    {
      path: '/member',
      component: () => import('@/views/Member/MemberLayout.vue'), // ✅ Layout 統一包 Sidebar
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          name: 'member',
          component: () => import('@/views/Member/MemberHome.vue'),
        },
        {
          path: 'profile',
          name: 'memberProfile',
          component: () => import('@/views/Member/MemberProfile.vue'),
        },
        {
          path: 'level',
          name: 'memberLevel',
          component: () => import('@/views/Member/MemberLevel.vue'),
        },
        {
          path: 'orders',
          name: 'memberOrders',
          component: () => import('@/views/Member/MemberOrders.vue'),
        },
        {
          path: 'shows',
          name: 'memberShows',
          component: () => import('@/views/Member/MemberShows.vue'),
        },
        {
          path: 'favorite',
          name: 'memberFavorite',
          component: () => import('@/views/Member/MemberFavorite.vue'),
        },
      ],
    },

    // =========================
    // 🔐 登入 / OAuth / 密碼
    // =========================
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/Member/LoginRegisterView.vue'),
    },
    {

      path: '/auth/google-callback',
      name: 'GoogleCallback',
      component: () => import('@/views/Member/GoogleCallbackView.vue'),
    },
    {
      path: '/auth/line-callback',
      name: 'LineCallback',
      component: () => import('@/views/Member/LineCallbackView.vue'),
    },
    {
      path: '/forgot-password',
      redirect: '/login',
    },
    {
      path: '/reset-password',
      name: 'ResetPassword',
      component: () => import('@/views/Member/ResetPasswordView.vue'),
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
})


// ===========================================
// 🛡️ 全域導航守衛 (Global Navigation Guard)
// ===========================================
router.beforeEach(async (to, from, next) => {
  const token = localStorage.getItem('token')

  // 需要登入的頁面
  if (to.meta.requiresAuth && !token) {
    alert('請先登入才能訪問此頁面！')
    return next({ name: 'login', query: { redirect: to.fullPath } })
  }

  // 若有 token，驗證是否過期
  if (token) {
    try {
      const res = await fetch('https://localhost:7231/api/Auth/ValidateToken', {
        headers: { Authorization: `Bearer ${token}` },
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

  // 防止已登入使用者進登入頁
  if (to.name === 'login' && token) {
    return next({ name: 'member' })
  }

  next()
})

export default router
