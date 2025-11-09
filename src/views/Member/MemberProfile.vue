<template>
    <div class="complete-profile-page">
        <div class="stars-bg"></div>
        <div class="planets-decoration"></div>

        <div class="container pt-4 pb-5">
            <div class="profile-card mx-auto">
                <div class="text-center mb-4">
                    <h2 class="page-title">{{ isRegistering ? '完成註冊' : '編輯個人資料' }}</h2>
                    <p class="page-subtitle">{{ isRegistering ? '請填寫您的個人資訊以完成註冊' : '完善您的星際檔案，探索更多宇宙奧秘' }}</p>
                </div>

                <form @submit.prevent="submitProfile">
                    <div class="row g-4">
                        <div class="col-md-7">
                            <div class="form-section">
                                <h5 class="section-title">
                                    <i class="fi fi-rr-file-user"></i> 基本資料
                                </h5>

                                <div class="mb-3">
                                    <label class="form-label">
                                        <i class="fi fi-rr-user me-2"></i>姓名 <span class="required">*</span>
                                    </label>
                                    <input type="text" class="form-control space-input" v-model="name" placeholder="請輸入您的姓名" required />
                                </div>

                                <div class="mb-3">
                                    <label class="form-label">
                                        <i class="fi fi-rr-phone-call me-2"></i>手機號碼 <span class="required">*</span>
                                    </label>
                                    <input type="tel" class="form-control space-input" v-model="phone" maxlength="10" pattern="[0-9]{10}" placeholder="0912345678" required />
                                </div>

                                <div class="mb-3">
                                    <label class="form-label">
                                        <i class="fi fi-rr-marker me-2"></i>居住地址 <span class="optional">(選填)</span>
                                    </label>
                                    <div class="row g-2">
                                        <div class="col-md-4">
                                            <select class="form-select space-input" v-model="city">
                                                <option disabled value="">縣市</option>
                                                <option v-for="c in cities" :key="c">{{ c }}</option>
                                            </select>
                                        </div>
                                        <div class="col-md-4">
                                            <select class="form-select space-input" v-model="district" :disabled="!city">
                                                <option disabled value="">鄉鎮市區</option>
                                                <option v-for="d in districts" :key="d">{{ d }}</option>
                                            </select>
                                        </div>
                                        <div class="col-md-4">
                                            <input type="text" class="form-control space-input" v-model="postalCode" placeholder="郵遞區號" maxlength="5" pattern="[0-9]{3,5}" />
                                        </div>
                                    </div>
                                    <div class="mt-2">
                                        <input type="text" class="form-control space-input" v-model="street" placeholder="街道地址" />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="col-md-5">
                            <div class="form-section">
                                <h5 class="section-title">
                                    <i class="fi fi-rr-portrait"></i> 選擇頭像
                                </h5>
                                <div class="avatar-grid">
                                    <div
                                        v-for="n in 9"
                                        :key="n"
                                        class="avatar-wrapper"
                                        :class="{ active: selectedAvatar === n }"
                                        @click="selectedAvatar = n"
                                    >
                                        <img :src="`/img/avatars/avatar${n}.png`" :alt="`頭像 ${n}`" />
                                        <div class="avatar-check" v-if="selectedAvatar === n">
                                            <i class="fi fi-rr-check"></i>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div class="button-group mt-4">
                        <button type="submit" class="btn btn-space-primary" :disabled="loading">
                            <i class="fi fi-rr-disk me-2"></i>
                            {{ loading ? '處理中...' : (isRegistering ? '完成註冊' : '儲存變更') }}
                        </button>
                        <button v-if="!isRegistering" type="button" class="btn btn-space-secondary" @click="confirmBack">
                            <i class="fi fi-rr-arrow-left me-2"></i>
                            返回會員中心
                        </button>
                    </div>
                </form>
            </div>
        </div>

        <transition name="slide-up">
            <div v-if="showToast" class="custom-toast">
                <div class="toast-icon">
                    <i class="fi fi-rr-check"></i>
                </div>
                <div class="toast-text">
                    <strong>{{ toastTitle }}</strong>
                    <p>{{ toastMessage }}</p>
                </div>
            </div>
        </transition>
    </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { useRouter } from 'vue-router'
import Swal from 'sweetalert2'

const router = useRouter()
const name = ref('')
const phone = ref('')
const city = ref('')
const district = ref('')
const postalCode = ref('')
const street = ref('')
const selectedAvatar = ref(1)
const loading = ref(false)
const hasUnsavedChanges = ref(false)
const showToast = ref(false)
const isInitialLoad = ref(true)
const isRegistering = ref(false) // 🔥 新增：判斷是否為註冊流程
const toastTitle = ref('更新成功！')
const toastMessage = ref('您的資料已儲存')

const cities = [
    '台北市','新北市','桃園市','台中市','台南市','高雄市','基隆市','新竹市','嘉義市',
    '宜蘭縣','花蓮縣','台東縣','苗栗縣','彰化縣','南投縣','雲林縣','嘉義縣','屏東縣',
    '澎湖縣','金門縣','連江縣'
]

const cityDistrictMap = {
    '台北市': ['中正區','大同區','中山區','松山區','大安區','萬華區','信義區','士林區','北投區','內湖區','南港區','文山區'],
    '新北市': ['板橋區','三重區','中和區','永和區','新莊區','新店區','樹林區','鶯歌區','三峽區','淡水區','汐止區','瑞芳區','土城區','蘆洲區','五股區','泰山區','林口區','深坑區','石碇區','坪林區','三芝區','石門區','八里區','平溪區','雙溪區','貢寮區','金山區','萬里區','烏來區'],
    '桃園市': ['桃園區','中壢區','平鎮區','八德區','楊梅區','蘆竹區','大溪區','龍潭區','龜山區','大園區','觀音區','新屋區','復興區'],
    '台中市': ['中區','東區','南區','西區','北區','西屯區','南屯區','北屯區','豐原區','大里區','太平區','清水區','沙鹿區','大甲區','東勢區','梧棲區','烏日區','神岡區','大肚區','大雅區','后里區','霧峰區','潭子區','龍井區','外埔區','和平區','石岡區','大安區','新社區'],
    '台南市': ['中西區','東區','南區','北區','安平區','安南區','永康區','歸仁區','新化區','左鎮區','玉井區','楠西區','南化區','仁德區','關廟區','龍崎區','官田區','麻豆區','佳里區','西港區','七股區','將軍區','學甲區','北門區','新營區','後壁區','白河區','東山區','六甲區','下營區','柳營區','鹽水區','善化區','大內區','山上區','新市區','安定區'],
    '高雄市': ['新興區','前金區','苓雅區','鹽埕區','鼓山區','旗津區','前鎮區','三民區','楠梓區','小港區','左營區','仁武區','大社區','岡山區','路竹區','阿蓮區','田寮區','燕巢區','橋頭區','梓官區','彌陀區','永安區','湖內區','鳳山區','大寮區','林園區','鳥松區','大樹區','旗山區','美濃區','六龜區','內門區','杉林區','甲仙區','桃源區','那瑪夏區','茂林區','茄萣區'],
    '基隆市': ['仁愛區','信義區','中正區','中山區','安樂區','暖暖區','七堵區'],
    '新竹市': ['東區','北區','香山區'],
    '嘉義市': ['東區','西區'],
    '宜蘭縣': ['宜蘭市','頭城鎮','礁溪鄉','壯圍鄉','員山鄉','羅東鎮','三星鄉','大同鄉','五結鄉','冬山鄉','蘇澳鎮','南澳鄉'],
    '花蓮縣': ['花蓮市','新城鄉','秀林鄉','吉安鄉','壽豐鄉','鳳林鎮','光復鄉','豐濱鄉','瑞穗鄉','萬榮鄉','玉里鎮','卓溪鄉','富里鄉'],
    '台東縣': ['台東市','綠島鄉','蘭嶼鄉','延平鄉','卑南鄉','鹿野鄉','關山鎮','海端鄉','池上鄉','東河鄉','成功鎮','長濱鄉','太麻里鄉','金峰鄉','大武鄉','達仁鄉'],
    '苗栗縣': ['竹南鎮','頭份市','三灣鄉','南庄鄉','獅潭鄉','後龍鎮','通霄鎮','苑裡鎮','苗栗市','造橋鄉','頭屋鄉','公館鄉','大湖鄉','泰安鄉','銅鑼鄉','三義鄉','西湖鄉','卓蘭鎮'],
    '彰化縣': ['彰化市','芬園鄉','花壇鄉','秀水鄉','鹿港鎮','福興鄉','線西鄉','和美鎮','伸港鄉','員林市','社頭鄉','永靖鄉','埔心鄉','溪湖鎮','大村鄉','埔鹽鄉','田中鎮','北斗鎮','田尾鄉','埤頭鄉','溪州鄉','竹塘鄉','二林鎮','大城鄉','芳苑鄉','二水鄉'],
    '南投縣': ['南投市','中寮鄉','草屯鎮','國姓鄉','埔里鎮','仁愛鄉','名間鄉','集集鎮','水里鄉','魚池鄉','信義鄉','竹山鎮','鹿谷鄉'],
    '雲林縣': ['斗南鎮','大埤鄉','虎尾鎮','土庫鎮','褒忠鄉','東勢鄉','台西鄉','崙背鄉','麥寮鄉','斗六市','林內鄉','古坑鄉','莿桐鄉','西螺鎮','二崙鄉','北港鎮','水林鄉','口湖鄉','四湖鄉','元長鄉'],
    '嘉義縣': ['番路鄉','梅山鄉','竹崎鄉','阿里山鄉','中埔鄉','大埔鄉','水上鄉','鹿草鄉','太保市','朴子市','東石鄉','六腳鄉','新港鄉','民雄鄉','大林鎮','溪口鄉','義竹鄉','布袋鎮'],
    '屏東縣': ['屏東市','三地門鄉','霧台鄉','瑪家鄉','九如鄉','里港鄉','高樹鄉','鹽埔鄉','長治鄉','麟洛鄉','竹田鄉','內埔鄉','萬丹鄉','潮州鎮','泰武鄉','來義鄉','萬巒鄉','崁頂鄉','新埤鄉','南州鄉','林邊鄉','東港鎮','琉球鄉','佳冬鄉','新園鄉','枋寮鄉','枋山鄉','春日鄉','獅子鄉','車城鄉','牡丹鄉','恆春鎮','滿州鄉'],
    '澎湖縣': ['馬公市','西嶼鄉','望安鄉','七美鄉','白沙鄉','湖西鄉'],
    '金門縣': ['金沙鎮','金湖鎮','金寧鄉','金城鎮','烈嶼鄉','烏坵鄉'],
    '連江縣': ['南竿鄉','北竿鄉','莒光鄉','東引鄉']
}

const districts = computed(() => cityDistrictMap[city.value] || [])

// 🔥 頁面載入時判斷模式

onMounted(async () => {
  // 🔹 檢查是否為註冊流程
  const tempRegister = localStorage.getItem('tempRegister')

  // ✅ 如果進的是 /register/profile 但沒有暫存資料
  if (window.location.pathname === '/register/profile' && !tempRegister) {
    await Swal.fire({
      icon: 'warning',
      title: '請先從註冊頁開始',
      confirmButtonText: '確定',
      confirmButtonColor: '#733DB1'
    })
    router.push('/login')
    return
  }

  if (tempRegister) {
    // 註冊模式
    isRegistering.value = true
    console.log('📝 進入註冊模式')
  } else {
    // 編輯模式：載入現有會員資料
    const userData = localStorage.getItem('user')
    if (!userData) {
      await Swal.fire({
        icon: 'warning',
        title: '請先登入',
        confirmButtonText: '前往登入',
        confirmButtonColor: '#733DB1'
      })
      router.push('/login')
      return
    }

    const user = JSON.parse(userData)
    name.value = user.Name || ''
    phone.value = user.Phone || ''
    selectedAvatar.value = user.AvatarOption || 1

    if (user.Address) {
      const parts = user.Address.split('|')
      city.value = parts[0] || ''
      district.value = parts[1] || ''
      postalCode.value = parts[2] || ''
      street.value = parts[3] || ''
    }
  }

  hasUnsavedChanges.value = false
  setTimeout(() => {
    isInitialLoad.value = false
  }, 100)
})

// 欄位變更檢測
watch([name, phone, city, district, postalCode, street, selectedAvatar], () => {
    if (!isInitialLoad.value) {
        hasUnsavedChanges.value = true
    }
}, { deep: true })

// 當城市改變時，清空區域選擇
watch(city, (newCity, oldCity) => {
    if (newCity !== oldCity && !isInitialLoad.value) {
        district.value = ''
    }
})

// 🔥 修正後的 submitProfile 函數（支援註冊與編輯）
const submitProfile = async () => {
  if (!name.value || !phone.value) {
    await Swal.fire({
      icon: 'warning',
      title: '請填寫完整資料',
      text: '姓名和手機號碼都必填喔！',
      confirmButtonText: '確定',
      confirmButtonColor: '#733DB1'
    })
    return
  }
  loading.value = true

  try {
    const fullAddress = `${city.value || ''}|${district.value || ''}|${postalCode.value || ''}|${street.value || ''}`

    if (isRegistering.value) {
      // 🔹 註冊模式：完整註冊流程
      const tempRegister = JSON.parse(localStorage.getItem('tempRegister') || '{}')

      const res = await fetch('https://localhost:7231/api/Auth/CompleteRegister', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          Account: tempRegister.account,
          Email: tempRegister.email,
          Password: tempRegister.password,
          Name: name.value,
          Phone: phone.value,
          Address: fullAddress,
          AvatarOption: selectedAvatar.value
        })
      })

      const data = await res.json()

      if (res.ok && data.success) {
        // 清除臨時資料
        localStorage.removeItem('tempRegister')

        // 顯示成功提示
        toastTitle.value = '註冊成功!'
        toastMessage.value = '您的帳號已建立完成,正在前往登入...'
        showToast.value = true
        hasUnsavedChanges.value = false

        setTimeout(() => {
          showToast.value = false
          router.push('/login')
        }, 2500)
      } else {
        await Swal.fire({
          icon: 'error',
          title: '註冊失敗',
          text: data.message || '伺服器未回應,請稍後再試',
          confirmButtonText: '確定',
          confirmButtonColor: '#733DB1'
        })
      }
    } else {
      // 🔹 編輯模式：更新現有會員資料
      const token = localStorage.getItem('token')
      const user = JSON.parse(localStorage.getItem('user') || '{}')

      if (!token || !user.No) {
        await Swal.fire({
          icon: 'warning',
          title: '登入資訊異常',
          text: '請重新登入後再試。',
          confirmButtonText: '前往登入',
          confirmButtonColor: '#733DB1'
        })
        router.push('/login')
        return
      }

      // 🔹 呼叫 API 更新會員資料
      const res = await fetch('https://localhost:7231/api/Member/UpdateProfile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          Name: name.value,
          Phone: phone.value,
          Address: fullAddress,
          AvatarOption: selectedAvatar.value
        })
      })

      const data = await res.json()

      if (res.ok && data.success) {
        // 更新 localStorage
        user.Name = name.value
        user.Phone = phone.value
        user.Address = fullAddress
        user.AvatarOption = selectedAvatar.value
        localStorage.setItem('user', JSON.stringify(user))
        window.dispatchEvent(new Event('user-updated'))

        await Swal.fire({
          icon: 'success',
          title: '更新成功 ✨',
          text: '您的資料已成功儲存,將返回會員中心!',
          confirmButtonText: '確定',
          confirmButtonColor: '#733DB1'
        })

        // 🔹 清除暫存變數並導回會員中心
        hasUnsavedChanges.value = false
        router.push('/member')
      } else {
        // ❌ 更新失敗提示
        await Swal.fire({
          icon: 'error',
          title: '更新失敗',
          text: data.message || '伺服器未回應,請稍後再試。',
          confirmButtonText: '確定',
          confirmButtonColor: '#733DB1'
        })
      }
    }
  } catch (err) {
    console.error(err)
    // ⚠️ 伺服器錯誤提示
    await Swal.fire({
      icon: 'error',
      title: '伺服器錯誤',
      text: err.message || '連線異常,請稍後再試。',
      confirmButtonText: '確定',
      confirmButtonColor: '#733DB1'
    })
  } finally {
    loading.value = false
  }
}

// 點擊返回時確認
const confirmBack = () => {
    if (hasUnsavedChanges.value && !confirm('您尚未儲存變更，確定要離開嗎？')) return
    router.push('/member')
}

// 離開頁面警告
function handleBeforeUnload(e) {
    if (hasUnsavedChanges.value) {
        e.preventDefault()
        e.returnValue = ''
    }
}
onMounted(() => window.addEventListener('beforeunload', handleBeforeUnload))
onBeforeUnmount(() => window.removeEventListener('beforeunload', handleBeforeUnload))
</script>


<style scoped>
/* 🌌 整體背景 */
.complete-profile-page {
    min-height: 100vh;
    height: 100vh;
    padding-top: 15px;
    padding-bottom: 60px;
    /* --- 修改此處為線性漸變星空背景 --- */
    background: linear-gradient(135deg, #0c0c2e 0%, #1a1a3a 30%, #2d1b69 60%, #000 100%);
    /* ---------------------------------- */
    position: relative;
    overflow: hidden;
}

/* ✨ 星空背景動畫 */
.stars-bg {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-image:
        radial-gradient(2px 2px at 20px 30px, #eee, rgba(0,0,0,0)),
        radial-gradient(2px 2px at 60px 70px, #fff, rgba(0,0,0,0)),
        radial-gradient(1px 1px at 50px 50px, #fff, rgba(0,0,0,0)),
        radial-gradient(1px 1px at 130px 80px, #fff, rgba(0,0,0,0)),
        radial-gradient(2px 2px at 90px 10px, #fff, rgba(0,0,0,0));
    background-repeat: repeat;
    background-size: 200px 200px;
    animation: twinkle 5s infinite;
    opacity: 0.8;
    z-index: 1;
}

@keyframes twinkle {
    0%, 100% { opacity: 0.7; }
    50% { opacity: 1; }
}

/* 🪐 裝飾行星 */
.planets-decoration {
    position: absolute;
    top: 10%;
    right: 10%;
    width: 150px;
    height: 150px;
    background: radial-gradient(circle at 30% 30%, #8b5cf6, #6366f1);
    border-radius: 50%;
    opacity: 0.15;
    filter: blur(40px);
    animation: float 8s ease-in-out infinite;
    z-index: 1;
}

@keyframes float {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-30px); }
}

/* 🎴 主卡片  */
.profile-card {
    background: #FFFFFF;
    border: none; /* 移除原本的半透明邊框 */
    box-shadow: 0 10px 40px 0 rgba(0, 0, 0, 0.2); /* 更清晰的陰影 */
    border-radius: 24px;
    padding: 50px;
    max-width: 1000px;
    position: relative;
    z-index: 2;
    max-height: none;
    overflow: visible;
}

/* 📝 標題樣式 */
.page-title {
    font-size: 32px;
    font-weight: 700;
    /* 💡 改為深色實色，確保在白色背景上的對比度 */
    color: #1e293b;
    -webkit-background-clip: unset;
    background-clip: text;
    -webkit-text-fill-color: unset;
    margin-bottom: 8px;
}
.page-subtitle {
    color: #1e293b;
    font-size: 16px;
}

/* 📋 表單區塊 */
.form-section {
    /* 💡 讓表單區塊變成純白色或淺淺的灰色，讓它與卡片主體（白色）有所區分 */
    background: #f8fafc; /* 淺灰色，增加層次感 */
    border-radius: 16px;
    padding: 24px;
    height: 100%;
    border: 1px solid #e2e8f0; /* 淺色邊框 */
}
.section-title {
    font-size: 18px;
    font-weight: 600;
    color: #1e293b;
    margin-bottom: 20px;
    display: flex;
    align-items: center;
    gap: 8px;
}

.section-title i {
    color: #733DB1;
    font-size: 20px;
}

/* 🔤 表單標籤 */
.form-label {
    font-weight: 600;
    /* 💡 改為深色標籤文字，確保可讀性 */
    color: #334155;
    margin-bottom: 8px;
    display: flex;
    align-items: center;
}
.form-label i {
    color: #733DB1;
    font-size: 16px;
}

.required {
    color: #ef4444;
    margin-left: 4px;
}

.optional {
    color: #94a3b8;
    font-weight: 400;
    font-size: 14px;
}

/* 📝 輸入框樣式 */
.space-input {
    border: 2px solid #e2e8f0;
    border-radius: 12px;
    padding: 12px 16px;
    font-size: 15px;
    transition: all 0.3s ease;
    background: #FFFFFF;
    color: #1e293b; /* 讓輸入框內的文字使用深色，確保清晰 */
}

.space-input:focus {
    border-color: #733DB1;
    box-shadow: 0 0 0 4px rgba(115, 61, 177, 0.1);
    outline: none;
}

.space-input::placeholder {
    color: #64748b;;
}

/* 🖼️ 頭像網格 */
.avatar-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
    margin-top: 16px;
}

.avatar-wrapper {
    position: relative;
    aspect-ratio: 1;
    border-radius: 50%;
    overflow: hidden;
    cursor: pointer;
    border: 3px solid transparent;
    transition: all 0.3s ease;
    background: linear-gradient(135deg, #f1f5f9, #e2e8f0);
}

.avatar-wrapper:hover {
    transform: scale(1.08);
    border-color: rgba(115, 61, 177, 0.3);
}

.avatar-wrapper.active {
    border-color: #733DB1;
    box-shadow: 0 0 20px rgba(115, 61, 177, 0.5);
    transform: scale(1.05);
}

.avatar-wrapper img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.avatar-check {
    position: absolute;
    bottom: 0;
    right: 0;
    width: 28px;
    height: 28px;
    background: linear-gradient(135deg, #9710b9, #9a05d4);
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 2px 8px rgba(43, 219, 239, 0.4);
}

.avatar-check i {
    color: white;
    font-size: 14px;
}

/* 🎯 按鈕區 */
.button-group {
    display: flex;
    gap: 12px;
    flex-wrap: wrap;
}

.btn-space-primary,
.btn-space-secondary {
    flex: 1;
    min-width: 200px;
    padding: 14px 28px;
    font-weight: 600;
    font-size: 16px;
    border-radius: 12px;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    transition: all 0.3s ease;
    cursor: pointer;
}

.btn-space-primary {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    box-shadow: 0 4px 15px rgba(115, 61, 177, 0.4);
}

.btn-space-primary:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(115, 61, 177, 0.6);
}

.btn-space-primary:disabled {
    opacity: 0.6;
    cursor: not-allowed;
}

.btn-space-secondary {
    background: white;
    color: #64748b;
    border: 2px solid #e2e8f0;
}

.btn-space-secondary:hover {
    background: #f8fafc;
    border-color: #cbd5e1;
    transform: translateY(-2px);
}

/* 🎊 成功提示 */
.custom-toast {
    position: fixed;
    top: 100px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    align-items: center;
    background: radial-gradient(circle at 30% 30%, rgba(60, 40, 130, 0.9), rgba(20, 10, 60, 0.95));    border: 1px solid rgba(255, 255, 255, 0.2);
    border-radius: 18px;
    padding: 20px 32px;
    box-shadow: 0 0 16px rgba(115, 61, 177, 0.35), 0 0 30px rgba(90, 0, 180, 0.25);    color: #fff;
    font-weight: 500;
    z-index: 3000;
    animation: glow-pulse 4s ease-in-out infinite;

    @keyframes glow-pulse {
      0%, 100% { box-shadow: 0 0 16px rgba(115, 61, 177, 0.35), 0 0 30px rgba(90, 0, 180, 0.25); }
      50% { box-shadow: 0 0 22px rgba(140, 90, 255, 0.6), 0 0 45px rgba(115, 61, 177, 0.4); }
    }

    .slide-up-enter-active, .slide-up-leave-active {
        transition: all 0.5s ease;
    }

    .slide-up-enter-from, .slide-up-leave-to {
        transform: translate(-50%, -100px);
        opacity: 0;
    }

    /* 🌟 小圖示的外框 */
    .toast-icon {
        background: rgba(255, 255, 255, 0.1);
        border-radius: 50%;
        width: 48px;
        height: 48px;
        display: flex;
        justify-content: center;
        align-items: center;
        font-size: 22px;
        margin-right: 16px;
        box-shadow: 0 0 10px rgba(150, 120, 255, 0.2);
    }

    .toast-icon i {
      color: #f2dfff;
      text-shadow: 0 0 6px rgba(200, 170, 255, 0.4);
    }

    /* ✨ 文字內容 */
    .toast-text strong {
        font-size: 18px;
        display: block;
        margin-bottom: 4px;
        color: #fff;
        letter-spacing: 0.5px;
    }

    .toast-text p {
        margin: 0;
        opacity: 0.9;
        font-size: 14px;
        color: #dcdcff;
    }
/* 📱 響應式設計 */
@media (max-width: 768px) {
    .profile-card {
        padding: 30px 20px;
        margin: 0 15px;
    }

    .avatar-grid {
        grid-template-columns: repeat(3, 1fr);
        gap: 12px;
    }

    .button-group {
        flex-direction: column;
    }

    .btn-space-primary,
    .btn-space-secondary {
        width: 100%;
        min-width: unset;
    }

    .page-title {
        font-size: 24px;
    }
}
}
</style>
