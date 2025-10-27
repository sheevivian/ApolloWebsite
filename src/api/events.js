import http from '@/api/http'

// 依 Swagger：Q, From, To, IncludePast, IncludeFutureRegardlessStatus, Page, PageSize, Sort, Category, Tags, MinFee, MaxFee
export async function listEvents(params = {}) {
  const p = {
    // 分頁（駝峰命名）
    Page: params.page ?? 1,
    PageSize: params.pageSize ?? 12,

    // 查詢條件（只在有值時才帶上）
    Q: (params.keyword ?? '').trim() || undefined,
    From: params.startDate || undefined, // 格式請用 'YYYY-MM-DD'
    To: params.endDate || undefined,

    // 這兩個布林很多後端會期望有值，給預設 false 最穩
    IncludePast: params.includePast ?? false,
    IncludeFutureRegardlessStatus: params.includeFuture ?? false,

    // 其他可選
    Sort: params.sort || undefined,
    Category: params.category || undefined,
    Tags: params.tags || undefined,
    MinFee: params.minFee ?? undefined,
    MaxFee: params.maxFee ?? undefined,
  }

  console.log('[api] GET /Events params =', p)
  const { data } = await http.get('/Events', { params: p })
  console.log('[api] /Events raw =', data)
  return normalizePaged(data)
}

export async function getEvent(no) {
  const { data } = await http.get(`/Events/${no}`)
  return data
}

function normalizePaged(x) {
  if (Array.isArray(x)) return { items: x, page: 1, pageSize: x.length, totalItems: x.length, totalPages: 1 }
  const items = x?.items ?? x?.data ?? x?.records ?? x?.rows ?? []
  const page = x?.page ?? x?.Page ?? x?.currentPage ?? 1
  const pageSize = (x?.pageSize ?? x?.PageSize ?? items.length) || 12
  const totalItems = x?.totalItems ?? x?.Total ?? x?.total ?? items.length
  const totalPages = x?.totalPages ?? Math.max(1, Math.ceil((totalItems || 0) / (pageSize || 1)))
  return { items, page, pageSize, totalItems, totalPages }
}
