import api from './http'

// 事件清單（支援查詢與分頁）
export async function listEvents(params = {}) {
  const { data } = await api.get('/events', { params })
  return normalizePagedResult(data)
}

// 取得單一事件
export async function getEvent(no) {
  const { data } = await api.get(`/events/${no}`)
  return data
}

// 已結束活動（若後端以 query 控制，統一用 status=past；你後端若是別的參數，改這裡即可）
export async function listPastEvents(params = {}) {
  const { data } = await api.get('/events', { params: { ...params, status: 'past' } })
  return normalizePagedResult(data)
}

// 推薦活動
export async function listRelatedEvents(no, take = 6) {
  const { data } = await api.get(`/events/${no}/related`, { params: { take } })
  return data
}

// 共用：兼容不同欄位命名
function normalizePagedResult(x) {
  return {
    items: x.items ?? x.data ?? [],
    page: x.page ?? x.currentPage ?? 1,
    pageSize: x.pageSize ?? x.page_size ?? 12,
    totalItems: x.totalItems ?? x.total ?? 0,
    totalPages: x.totalPages ?? Math.max(1, Math.ceil((x.totalItems ?? 0) / (x.pageSize ?? 12))),
  }
}
