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
      path: '/checkout',
      name: 'checkout',
      component: CheckOut, // 直接引入結帳頁面
    },
    {
      path: '/paydone',
      name: 'paydone',
      component: PayDone, // 直接引入付款完成頁面
    },
  ],
})

export default router
