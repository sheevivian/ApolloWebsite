// src/api/events.js
import http from '@/api/http'

// 小幫手：只保留「有值」的屬性（undefined 會被 axios 忽略）
function compact(obj) {
  return Object.fromEntries(
    Object.entries(obj).filter(([_, v]) => v !== undefined && v !== null && v !== '')
  )
}

// yyyy-mm-dd 簡單檢查（<input type=date> 正常輸出就是這個）
function isYmd(x) {
  return typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)
}

// 依 Swagger：Q, From, To, IncludePast, IncludeFutureRegardlessStatus, Page, PageSize, Sort, Category, Tags, MinFee, MaxFee
export async function listEvents(params = {}) {
  const p = compact({
    Page: params.page ?? 1,
    PageSize: params.pageSize ?? 20,

    // 查詢條件
    Q: (params.keyword ?? '').trim() || undefined,
    From: isYmd(params.startDate) ? params.startDate : undefined,
    To: isYmd(params.endDate) ? params.endDate : undefined,

    // 後端多半希望有預設值，false 最安全
    IncludePast: params.includePast ?? false,
    IncludeFutureRegardlessStatus: params.includeFuture ?? false,

    // 其他可選
    Sort: params.sort || undefined,
    Category: params.category || undefined,
    Tags: params.tags || undefined,
    MinFee: params.minFee ?? undefined,
    MaxFee: params.maxFee ?? undefined,
  })

  console.log('[api] GET /Events params =', p)
  const { data } = await http.get('/Events', { params: p })
  console.log('[api] /Events raw =', data)
  return normalizePaged(data)
}

export async function getEvent(no) {
  const { data } = await http.get(`/Events/${no}`)
  return data
}

// 這裡補齊後端 PascalCase 欄位（Items / TotalCount / TotalPages）
function normalizePaged(x) {
  if (Array.isArray(x)) {
    return { items: x, page: 1, pageSize: x.length, totalItems: x.length, totalPages: 1 }
  }

  const items =
    x?.items ??
    x?.Items ??      // ← 重要：你後端 PagedResult 是 Items
    x?.data ??
    x?.records ??
    x?.rows ??
    []

  const page =
    x?.page ??
    x?.Page ??
    x?.currentPage ??
    1

  const pageSize =
    (x?.pageSize ?? x?.PageSize ?? (Array.isArray(items) ? items.length : 20)) || 20;


  const totalItems =
    x?.totalItems ??
    x?.TotalCount ?? // ← 重要：你後端 PagedResult 是 TotalCount
    x?.Total ??
    x?.total ??
    (Array.isArray(items) ? items.length : 0)

  const totalPages =
    x?.totalPages ??
    x?.TotalPages ?? // ← 重要：你後端 PagedResult 是 TotalPages
    Math.max(1, Math.ceil((totalItems || 0) / (pageSize || 1)))

  return { items, page, pageSize, totalItems, totalPages }
}
