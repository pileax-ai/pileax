/**
 * Database Util
 *
 * @version 1.0
 */
import { shortId } from 'core/utils/crypto'
import { v4 as uuidv4 } from 'uuid'

export const iconByType = (type?: string): string => {
  switch (type) {
    case 'text':          return 'subject'
    case 'number':        return 'numbers'
    case 'select':        return 'o_arrow_drop_down_circle'
    case 'multiSelect':   return 'format_list_bulleted'
    case 'status':        return 'donut_large'
    case 'date':          return 'calendar_today'
    case 'checkbox':      return 'o_check_box'
    case 'url':           return 'link'
    case 'email':         return 'o_mail'
    case 'phone':         return 'call'
    case 'relation':      return 'arrow_outward'
    case 'createTime':    return 'schedule'
    case 'updateTime':    return 'schedule'
    case 'secret':        return 'security'
    default:              return 'subject'
  }
}

export const getNewPropertyId = (): string => {
  const id = uuidv4().replace(/-/g, '')
  return `p_${id}`
}

export const getNewOptionId = (): string => {
  const id = uuidv4().replace(/-/g, '')
  return `o_${id}`
}

//----------------------------------------------------------------------
// Sort Key
//----------------------------------------------------------------------
export interface SortableItem {
  id: string
  sortKey: number
}

// Default step between initial items
export const SORT_ORDER_STEP = 1000

/**
 * Compute sortKey for a newly created item.
 * - By default, appends after the last item.
 * - Pass `insertIndex` (0-based in the sorted list) to insert at a specific position.
 */
export function getNewSortKey<T extends SortableItem>(
  existingItems: T[],
  insertIndex?: number
): number {
  if (existingItems.length === 0) {
    return SORT_ORDER_STEP
  }

  // Ensure ascending order before computing neighbor bounds
  const sorted = [...existingItems].sort((a, b) => a.sortKey - b.sortKey)

  // Default: append to the end
  if (insertIndex === undefined || insertIndex >= sorted.length) {
    const last = sorted[sorted.length - 1]
    return last!.sortKey + SORT_ORDER_STEP
  }

  // Prepend to the beginning
  if (insertIndex <= 0) {
    const first = sorted[0]
    return first!.sortKey / 2
  }

  // Insert between insertIndex - 1 and insertIndex
  const prev = sorted[insertIndex - 1]
  const next = sorted[insertIndex]
  return prev!.sortKey + (next!.sortKey - prev!.sortKey) / 2
}

/**
 * Compute new sortKey for the moved item based on its neighbors after moving.
 * Returns `null` if floating-point precision collapsed and a full rebalance is required.
 */
export function calcMovedOrderKey<T extends SortableItem>(
  sortedItems: T[],
  movedIndex: number
): number | null {
  if (sortedItems.length <= 1) {
    return sortedItems[0]?.sortKey ?? SORT_ORDER_STEP
  }

  const prev = movedIndex > 0 ? sortedItems[movedIndex - 1] : null
  const next = movedIndex < sortedItems.length - 1 ? sortedItems[movedIndex + 1] : null

  // Moved to the very beginning
  if (!prev && next) {
    const candidate = next.sortKey - 1
    if (!(candidate < next.sortKey) || !Number.isFinite(candidate)) return null
    return candidate
  }

  // Moved to the very end
  if (prev && !next) {
    const candidate = prev.sortKey + SORT_ORDER_STEP
    if (!(candidate > prev.sortKey) || !Number.isFinite(candidate)) return null
    return candidate
  }

  // Moved between two items
  if (prev && next) {
    const mid = prev.sortKey + (next.sortKey - prev.sortKey) / 2
    // Precision collapsed: midpoint equals either neighbor
    if (!(mid > prev.sortKey) || !(mid < next.sortKey)) {
      return null
    }
    return mid
  }

  return SORT_ORDER_STEP
}

/**
 * Reassign evenly spaced sortKeys to `items` in their current order.
 * Only returns entries whose sortKey actually changed.
 */
export function calcRebalancedKeys<T extends SortableItem>(
  items: T[],
): Map<string, number> {
  const changed = new Map<string, number>()
  items.forEach((item, index) => {
    const next = (index + 1) * SORT_ORDER_STEP
    if (item.sortKey !== next) {
      changed.set(item.id, next)
    }
  })
  return changed
}
