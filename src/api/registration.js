import api from './http'

// 送出報名（純資料，下一步再去別人做的結帳頁）
export async function createRegistration(eventNo, payload) {
  // 後端建議 Endpoint：POST /registrations
  // payload 內容：{ eventNo, applicant: {...}, participants: [...] }
  const { data } = await api.post('/registrations', { eventNo, ...payload })
  return data // 建議回傳 registrationNo 讓你跳到成功頁
}

// 我的活動（需登入授權；若尚未做 Auth，可先用 mock 或 token）
export async function listMyEvents(params = {}) {
  const { data } = await api.get('/me/registrations', { params })
  return data?.items ?? []
}
