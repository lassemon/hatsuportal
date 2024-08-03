import { UserViewModel } from './UserViewModel'

export type UserListSortColumn = 'name' | 'email' | 'status' | 'createdAt'
export type UserListSortDirection = 'asc' | 'desc'

export interface UserListSortOrder {
  readonly column: UserListSortColumn
  readonly direction: UserListSortDirection
}

/** Newest users first. */
export const defaultUserListSortOrder: UserListSortOrder = { column: 'createdAt', direction: 'desc' }

const compareText = (first: string, second: string): number => first.localeCompare(second, undefined, { sensitivity: 'base' })

/** Ascending comparison per column; descending order reverses it. */
const ascendingComparators: Record<UserListSortColumn, (first: UserViewModel, second: UserViewModel) => number> = {
  name: (first, second) => compareText(first.name, second.name),
  email: (first, second) => compareText(first.email, second.email),
  // Active users first.
  status: (first, second) => Number(second.active) - Number(first.active),
  createdAt: (first, second) => first.createdAt - second.createdAt
}

/** Users that compare equal keep a predictable order: newest first, then by id. */
const compareNewestFirstThenById = (first: UserViewModel, second: UserViewModel): number =>
  second.createdAt - first.createdAt || first.id.localeCompare(second.id)

export const sortUsersForList = (users: readonly UserViewModel[], sortOrder: UserListSortOrder): UserViewModel[] => {
  const directionMultiplier = sortOrder.direction === 'asc' ? 1 : -1
  const compareBySelectedColumn = ascendingComparators[sortOrder.column]
  return [...users].sort(
    (first, second) => directionMultiplier * compareBySelectedColumn(first, second) || compareNewestFirstThenById(first, second)
  )
}

/** Clicking the sorted column flips its direction. Clicking another column sorts by it ascending, like every column. */
export const nextUserListSortOrder = (currentSortOrder: UserListSortOrder, clickedColumn: UserListSortColumn): UserListSortOrder => {
  if (currentSortOrder.column === clickedColumn) {
    return { column: clickedColumn, direction: currentSortOrder.direction === 'asc' ? 'desc' : 'asc' }
  }
  return { column: clickedColumn, direction: 'asc' }
}
