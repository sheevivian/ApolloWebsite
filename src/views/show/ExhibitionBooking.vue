<script setup>
  /* global $ */
  import { ref, onMounted, computed, watch, defineEmits } from 'vue';
  import { RouterLink, useRoute } from "vue-router";
  import TicketCalendar from '../../components/TicketCalendar.vue';
  import Swal from 'sweetalert2';

  const baseAddress = 'https://localhost:7231';
  const route = useRoute();
  const id = route.params.id;
  const ticketWithPrices = ref({ ticket: {}, prices: [] });
  const ticketStocks = ref([]);
  const ticketStock = ref([]);

  // ()==== 登入狀態 =====
  const currentUser = ref(null);
  const isLoggedIn = ref(false);

  // ================= 購物車數量 ================
  const emit = defineEmits(['refresh-cart']);

  // 日期格式化
  function formatDate(DateStr) {
    // 保持不變
    if (!DateStr) return '';
    const d = new Date(DateStr);
    const days = ['日','一','二','三','四','五','六'];
    return `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')} (${days[d.getDay()]})`;
  }

  // 判斷選擇日期是否小於今天
  const isDateOpen = computed(() => {
    if (!selectedDate.value) return false;
    const today = new Date();
    const selected = new Date(selectedDate.value);
    today.setHours(0,0,0,0);     // 只比年月日
    selected.setHours(0,0,0,0);
    return selected > today;
  });

  // 取得API-展覽資訊
  const fetchTicketDetail = async () => {
    try {
      const response = await fetch(`${ baseAddress }/api/Tickets/${ id }`);
      if (!response.ok) throw new Error('API 取得失敗');
      const data = await response.json();
      ticketWithPrices.value = data; // 將資料存入 ref
    } catch (error) {
      console.error(error);
    }
  };

  // 取得API-所有日期庫的存
  const fetchTicketStocks = async () => {
    try {
      const response = await fetch(`${ baseAddress }/api/Tickets/Stocks/${ id }`);
      if (!response.ok) throw new Error('API 取得失敗');
      const data = await response.json();
      ticketStocks.value = data; // 將資料存入 ref
    } catch (error) {
      console.error(error);
    }
  };

  // 選擇想購買的日期
  const selectedDate = ref(null);
  async function selectDate(date) {
    selectedDate.value = date;
    await fetchTicketStock(date);
    // 在這裡打開下一步購票頁面或跳出 modal
    $('#ticketTypeBox').removeClass('type-disappeared').addClass('type-appeared');
  }


  // 取得API-指定日期的庫存
  const fetchTicketStock = async (date) => {
    try {
      const selected = date || selectedDate.value;
      // 確保日期有被選擇
      if (!selected) {
        console.warn('尚未選擇日期');
        return;
      }
      const response = await fetch(`${ baseAddress }/api/Tickets/Stocks/${ id }/${ selected }`);
      if (!response.ok) throw new Error('API 取得失敗');
      const data = await response.json();
      ticketStock.value = data; // 將資料存入 ref
    } catch (error) {
      console.error(error);
    }
  };

  /* =====整合票種與庫存===== */
  const quantities = ref([]); // 存每個票種的數量

  const ticketOptions = computed(() => {
    if (!ticketWithPrices.value.prices) return [];

    const options = ticketWithPrices.value.prices.map(price => {
      // 用 ticketTypeNo 對應 stock 的 ticketNo
      const stock = ticketStock.value.find(s => s.ticketNo === price.ticketTypeNo);

      // 依票種設定最小數量（團體票=30, 其他票=1）
      let minQty = 1;
      if (price.type === "團體票") minQty = 30;

      return {
        ...price,
        totalStock: stock?.totalStock ?? 0,   // 沒找到就設 0
        price: stock?.price ?? price.price ?? 0,
        minQty
      };
    });
    console.log(options);
    return options;
  });

  // ===== 初始化數量 =====
  watch(ticketOptions, (options) => {
    if (options.length > 0) {
      quantities.value = options.map(() => 0);
    }
  });

  // ===== 增加數量 =====
  function increaseQty(index) {
    const ticket = ticketOptions.value[index];

    // 庫存不足 30 的團體票，自動設為 0
    if (ticket.type === "團體票" && ticket.totalStock < 30) {
      quantities.value[index] = 0;
      console.log('庫存不足30，自動設為0:', ticket.type);
      return;
    }

    // 團體票第一次按 + 時跳到 30
    if (ticket.type === "團體票" && quantities.value[index] === 0) {
      quantities.value[index] = ticket.minQty;
    } else {
      // 其他票種或已超過初始值，+1
      if ((quantities.value[index] || 0) < ticket.totalStock) {
        quantities.value[index]++;
      }
    }
  }

  // ===== 減少數量 =====
  function decreaseQty(index) {
    const ticket = ticketOptions.value[index];

    if (ticket.type === "團體票" && quantities.value[index] <= 30) {
      quantities.value[index] = 0;
    } else {
      quantities.value[index]--;
    }
  }

  // 手動輸入監控
  function onInputQty(index) {
    const ticket = ticketOptions.value[index];
    let value = quantities.value[index];

    if (ticket.type === "團體票") {
      if (value > 0 && value < 30 || value < 0) {
        quantities.value[index] = 0;
      } else if (value > ticket.totalStock) {
        quantities.value[index] = ticket.totalStock;
      }
    } else {
      if (value > ticket.totalStock) quantities.value[index] = ticket.totalStock;
      if (value < 0) quantities.value[index] = 0;
    }
  }

  // ===== 計算按鈕可用 =====
  const canIncrease = computed(() =>
    ticketOptions.value.map((ticket, index) =>
      (quantities.value[index] || 0) < (ticket.totalStock || 0)
    )
  );
  const canDecrease = computed(() =>
    quantities.value.map(qty => (qty || 0) > 0)
  );

  // 計算小計
  const subTotal = computed(() => {
    return ticketOptions.value.reduce((total, ticket, index) => {
      const qty = quantities.value[index] || 0;
      return total + (qty * ticket.price);
    }, 0);
  });

  onMounted(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });

    // ()讀登入資訊
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      currentUser.value = JSON.parse(userData);
      isLoggedIn.value = true;
    } else {
      currentUser.value = null;
      isLoggedIn.value = false;
    }

    fetchTicketDetail();
    fetchTicketStocks();
  });


  // ===== 加入購物車 =====
  const addToCart = async () => {
    if (!selectedDate.value) {
      alert("請先選擇日期！");
      return;
    }

    // 沒登入請他登入
    if (!isLoggedIn.value || !currentUser.value?.No) {
      return Swal.fire({
        title: "錯誤",
        text: "請先登入會員",
        icon: "error",
        theme: 'light'
      });
    }

    // 篩出數量 > 0 的票券
    const selectedTickets = ticketOptions.value
      .map((ticket, index) => ({
        ticketNo: ticket.ticketTypeNo, // 對應後端 TicketNo
        ticketDate: selectedDate.value,
        quantity: quantities.value[index],
      }))
      .filter(item => item.quantity > 0);

    if (selectedTickets.length === 0) {
      alert("請選擇至少一種票券數量！");
      return;
    }

    // ()取得token
    // const token = localStorage.getItem('token'); // 取得 Token
    //   if (!token) return;

    // const headers = { "Content-Type": "application/json" };
    //   if (token) headers['Authorization'] = `Bearer ${token}`;

    // 組成符合後端 DTO 的物件
    const payload = {
      userNo: currentUser.value.No,              // 你可以改成實際登入者ID
      cartCategory: "票券",
      ticsGroup: selectedTickets,
    };

    try {
      const response = await fetch(`${baseAddress}/api/Cart/AddToTicketCart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const err = await response.json();
        console.error("加入購物車失敗:", err);
        // alert("加入購物車失敗，請稍後再試");
        return Swal.fire({
          title: "錯誤",
          text: "加入購物車失敗，請稍後再試。",
          icon: "error",
          theme: 'light',
          timer: 1500,
          showConfirmButton: false,
        });
      }
      Swal.fire({
          title: "已成功加入購物車！",
          // text: "",
          icon: "success",
          theme: 'light',
          timer: 1500,
          showConfirmButton: false,
      });
      emit('refresh-cart');
    } catch (error) {
      console.error("網路錯誤:", error);
      alert("加入購物車時發生錯誤，請稍後再試");
    }
  };
</script>

<template>
  <div class="bg-white" style="margin-top: 55px; padding-bottom: 30px;">
    <div class="container pt-5">
      <div class="row gap-3">
        <div class="d-flex align-items-center gap-2">
          <!-- 分類標籤 -->
          <div v-if="ticketWithPrices.ticket.ticCateName" class="rounded-pill fs-6 fw-bold cateTag"
            :class="{
              'bg-primary text-white': ticketWithPrices.ticket.ticCateNo === 'TICPER',
              'bg-warning text-dark': ticketWithPrices.ticket.ticCateNo === 'TICPLA',
              'bg-danger text-white': ticketWithPrices.ticket.ticCateNo === 'TICSPE',
              'bg-success text-white': ticketWithPrices.ticket.ticCateNo === 'TICCOA',
              'bg-info text-white': ticketWithPrices.ticket.ticCateNo === 'TICTHE',
            }">
            {{ ticketWithPrices.ticket.ticCateName }}
          </div>
          <!-- 展覽名稱 -->
          <div class="fs-2 fw-bold text-limit-1 my-2">
            {{ ticketWithPrices.ticket.ticketName }}
          </div>
          <RouterLink to="/ticket/quickBook"
            class="ms-auto fs-5 text-white btn btn-back">
            回上一步<i class="fi fi-sr-undo" style="margin-left: 8px;"></i>
          </RouterLink>
        </div>
        <div class="col">
          <div style="height: 400px; overflow: hidden; display: flex; justify-content: center; align-items: center; border-radius: 16px;">
            <img :src="ticketWithPrices.ticket.imageUrl" :alt="ticketWithPrices.ticket.ticketName" style="width: 100%; height: 100%; object-fit: cover;">
          </div>
          <div class="d-flex mt-4">
            <div style="margin: 6px 0; border: 6px solid #733DB1"></div>
            <div class="fs-3 ms-2">展覽簡介</div>
          </div>
          <p class="py-2 pe-3" style="padding-left: 20px;">
            {{ ticketWithPrices.ticket.ticketDesc }}
          </p>

          <div class="d-flex mt-4">
            <div style="margin: 6px 0; border: 6px solid #733DB1"></div>
            <div class="fs-3 ms-2">時間及地點</div>
          </div>
          <div class="py-2 pe-3" style="padding-left: 20px;">
            <template v-if="ticketWithPrices.ticket.startDate">
              <div>
                展覽期間：{{ formatDate(ticketWithPrices.ticket.startDate) }}~{{ formatDate(ticketWithPrices.ticket.endDate) }}
              </div>
            </template>
            <div>
              場館地點：{{ ticketWithPrices.ticket.location }}
            </div>
            <div style="color: #FF5449;">
              <i class="fa-solid fa-circle-exclamation me-1"></i>天文館實際營運時間請依官網公告為準。
            </div>
          </div>

          <div class="d-flex mt-4">
            <div style="margin: 6px 0; border: 6px solid #733DB1"></div>
            <div class="fs-3 ms-2">票種說明</div>
          </div>
          <div class="py-2 pe-3" style="padding-left: 20px;">
            <div v-for="price in ticketWithPrices.prices" :key="price.ticketTypeNo" class="d-flex">
              <div class="d-flex">
                <div style="width: 65px;">{{ price.type }}</div>
                <div>：</div>
              </div>
              <div>{{ price.conditionText }}</div>
            </div>
            <div style="color: #FF5449;">
              <i class="fa-solid fa-circle-exclamation me-1"></i>購買優待票、免費入場者，【務必備妥相關證件】入場前供工作人員查驗。
            </div>
          </div>

          <!-- <div class="d-flex mt-4">
            <div style="margin: 6px 0; border: 6px solid #733DB1"></div>
            <div class="fs-3 ms-2">購票說明</div>
          </div>
          <div class="py-2 pe-3" style="padding-left: 20px;">
            <div>
              當日票券恕無法於網路上訂票，請至臨櫃購買。另僅開放購買兩個月內的票券。
            </div>
          </div> -->
        </div>
        <div class="col" v-if="ticketWithPrices.ticket.ticketNo">
          <div>
            <TicketCalendar :ticketNo="ticketWithPrices.ticket.ticketNo" @select-date="selectDate" />
          </div>
          <div class="py-2 pe-3" style="padding-left: 20px;">
            <div>
              本系統僅開放「隔日至兩個月內」之票券預訂；當日票券恕不提供線上訂票，請至現場櫃檯購買。
            </div>
          </div>

          <div v-if="!isLoggedIn"
               id="ticketTypeBox"
               class="mt-5 position-relative type-disappeared fs-2 fw-bold"
               style="color: #FF5449;">
            <i class="fa-solid fa-circle-exclamation me-1"></i>請先登入會員。
          </div>

          <div v-if="!isDateOpen"
               id="ticketTypeBox"
               class="mt-5 position-relative type-disappeared fs-2 fw-bold"
               style="color: #FF5449;">
            <i class="fa-solid fa-circle-exclamation me-1"></i>選擇日期尚未開放。
          </div>




          <div v-else id="ticketTypeBox"
                class="mt-4 position-relative type-disappeared">
            <div class="">
              <!-- <div style="color:#FFFFFF; font-size: 25px;">
                選擇日期
              </div> -->
              <div v-if="selectedDate" class="selectedDate">
                {{ formatDate(selectedDate) }}
              </div>
              <div v-else class="selectedDate">
              </div>
            </div>
            <div class="mt-3 d-flex">
              <!-- <div style="color:#FFFFFF; font-size: 25px;">
                選擇票種
              </div> -->
              <div class="selectType" v-if="ticketOptions.length > 0">
                <div v-for="(ticket, index) in ticketOptions" :key="ticket.ticketTypeNo" class="selectTypeOption">
                  <div style="padding-right: 8px; padding-top: 10px; padding-bottom: 10px; width: 120px;">
                    {{ ticket.type }}
                  </div>
                  <div class="d-flex align-items-center" style="padding: 10px 8px;">
                    <div style="font-size: 20px;">$</div><div class="d-flex justify-content-end" style="font-size: 30px; width: 55px;">{{ ticket.price }}</div>
                  </div>
                  <div  class="quanBlock-tic d-flex align-items-center ms-auto"
                        :class="{ 'quanBlock-tic-Disable': quantities[index] === 0 }">
                    <button class="btnQuanMinus-tic" :disabled="!canDecrease[index]" @click="decreaseQty(index)">
                      <i class="fa-solid fa-minus"></i>
                    </button>
                    <div class="inputQuan-tic">
                      <input  type="number"
                              v-model.number="quantities[index]"
                              :max="ticket.totalStock"
                              :disabled="ticketOptions[index].totalStock === 0"
                              @input="() => onInputQty(index)" />
                    </div>
                    <button class="btnQuanPlus-tic"
                            :disabled="!canIncrease[index]"
                            @click="increaseQty(index)">
                      <i class="fa-solid fa-plus"></i>
                    </button>
                  </div>
                </div>
              </div>
              <!-- <div style="position: relative;" class="selectedOption">
                <div>
                  {{ selectedType }}
                </div>
                <div class="select-menu">
                  <div class="select-dropdown" >
                    <ul class="d-flex flex-column align-items-center" style="list-style: none; padding: 6px 6px;">
                      <li
                        v-for="price in ticketWithPrices.prices"
                        :key="price.ticketTypeNo"
                        @click="selectType(price.type)"
                        style="cursor: pointer;">
                        {{ price.type }}
                      </li>
                    </ul>
                  </div>
                </div>
              </div> -->
            </div>
            <div class="mt-1 d-flex align-items-center">
              <div style="font-size: 30px; font-weight: bold; width: 128px;">
                小計
              </div>
              <div class="totalAmount ms-auto">
                <span style="font-size: 20px;">$</span>
                <span style="font-size: 40px; margin-left: 10px; margin-right: 20px;">{{ subTotal }}</span>
              </div>
            </div>
            <div class="btn btn-addToCard" @click="addToCart">
              加入購物車
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style setup>
.cateTag {
  width: fit-content;
  height: 30px;
  padding: 3px 8px;
}

.btn-back {
  border-radius: 30px;
  background-color: #733DB1;
}

.btn-back:hover {
  border-radius: 30px;
  background-color: rgba(115, 61, 177, 0.8);
}

.btn-back:focus, .btn-back:active {
  border-radius: 30px !important;
  background-color: rgba(115, 61, 177, 0.8) !important;
}

.text-limit-1 {
  display: -webkit-box;
  -webkit-line-clamp: 1;   /* 顯示 1 行 */
  -webkit-box-orient: vertical;
  overflow: hidden;
  min-height: calc(1.5em * 1); /* 固定高度為 1 行（依字體行高調整） */
  line-height: 1.5em;
}

.type-disappeared {
  opacity: 0
}

.type-appeared {
  opacity: 1
}

.selectedDate {
  color: #000000;
  height: 50px;
  font-size: 30px;
  font-weight: bold;
  border-bottom: #000000 2px dotted;
}

.selectType {
  color: #000000;
  /* background-color:#FFFFFF; */
  flex-grow: 1;
  /* margin-left: 16px;
  padding: 10px 30px;
  border-radius: 8px; */
  font-size: 25px;
  /* font-weight: bold; */
  border-bottom: #000000 2px dotted;
}

.selectTypeOption {
  display: flex;
  align-items: center;
}

.quanBlock-tic {
      /* background: #ffffff;
      border-color: #000000;
      border-style: solid;
      border-width: 1px; */
      box-sizing: content-box;
      display: inline-flex;
      justify-content: space-between;
  }

  .quanBlock-tic-Disable {
    /* background-color: #E8E0EA !important; */
  }

  .btnQuanMinus-tic {
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
      padding: 3px 3px 3px 3px;
      background-color: #733DB1;
      width: 40px;
      height: 40px;
      color: #FFFFFF;
      border: none;
      border-radius: 50%;
  }

  .inputQuan-tic {
      display: inline-flex;
      align-items: center;
      position: relative;
      background-color: #ffffff;
      border: none;

  }

  .inputQuan-tic input {
      all: unset;
      font-size: 30px;
      box-sizing: border-box;
      width: 60px;
      text-align: center;
      color: #000000;
  }

  /* 關掉input number的上下按鈕 */
  .inputQuan-tic input::-webkit-outer-spin-button,
  .inputQuan-tic input::-webkit-inner-spin-button {
      -webkit-appearance: none;
      margin: 0;
  }

  /* 關掉input number的上下按鈕-Firefox */
  .inputQuan-tic input[type=number] {
      -moz-appearance: textfield;
  }

  .btnQuanPlus-tic {
      display: flex;
      justify-content: center;
      align-items: center;
      position: relative;
      padding: 3px 3px 3px 3px;
      background-color: #733DB1;
      width: 40px;
      height: 40px;
      color: #FFFFFF;
      border: none;
      border-radius: 50%;
  }

  .btnQuanPlus-tic:disabled,
  .btnQuanMinus-tic:disabled {
    background-color: #E8E0EA !important;
  }

  .totalAmount {
    color: #FF5449;
    font-weight: bold;
    display: flex;
    justify-content: center;
    align-items: center;
  }

  .btn-addToCard {
    width: 100%;
    margin-top: 10px;
    font-size: 25px;
    border-radius: 15px;
    background-color: #FFA500;
    color: #FFFFFF;
    font-weight: bold;
  }

  .btn-addToCard:hover,
  .btn-addToCard:focus,
  .btn-addToCard:active {
    outline: none;
    background: #FFB326 !important;
    color: #FFFFFF !important;
  }

/* .select-menu {
  position: absolute;
  top: 0px;
  left: 440px
}

.select-dropdown {
  background-color: #733DB1;
  border-radius: 15px;
  font-size: 18px;
  color: #FFFFFF;
  font-weight: normal;
  width: 100px;
}

.select-dropdown li {
  position: relative;
  border-bottom: 3px solid #733DB1;
  width: fit-content;
  padding: 3px 0;
}

/* 初始狀態：底線寬度為 0 */
/*.select-dropdown li::after {
  content: '';
  position: absolute;
  bottom: 0px;
  left: 0;
  width: 0;
  height: 3px;
  background-color: #FFA500;
  border-radius: 3px;
  transition: width 0.3s ease;*/ /* ← 這裡加 transition */
/*}

/* 底線改用 after 畫，可以圓角 */
/*.select-dropdown li:hover::after {
  width: 100%;
}

.select-dropdown li:active:after {
  width: 100%;
}*/
</style>

