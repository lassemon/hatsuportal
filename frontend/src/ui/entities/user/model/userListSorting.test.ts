import { describe, expect, it } from 'vitest'
import { UserRoleEnum } from '@hatsuportal/common'
import { UserViewModel, UserViewModelDTO } from './UserViewModel'
import { defaultUserListSortOrder, nextUserListSortOrder, sortUsersForList } from './userListSorting'

const user = (overrides: Partial<UserViewModelDTO> & Pick<UserViewModelDTO, 'id'>): UserViewModel =>
  new UserViewModel({
    name: `name-${overrides.id}`,
    email: `${overrides.id}@example.com`,
    roles: [UserRoleEnum.Viewer],
    active: true,
    createdAt: 1000,
    updatedAt: null,
    ...overrides
  })

const idsOf = (users: UserViewModel[]) => users.map((sortedUser) => sortedUser.id)

describe('userListSorting', () => {
  it('sorts newest users first by default', () => {
    const users = [user({ id: 'oldest', createdAt: 100 }), user({ id: 'newest', createdAt: 300 }), user({ id: 'middle', createdAt: 200 })]

    expect(idsOf(sortUsersForList(users, defaultUserListSortOrder))).toEqual(['newest', 'middle', 'oldest'])
  })

  it('sorts names alphabetically, ignoring case, and reverses them in descending order', () => {
    const users = [user({ id: 'b', name: 'bob' }), user({ id: 'a', name: 'Alice' }), user({ id: 'c', name: 'Carol' })]

    expect(idsOf(sortUsersForList(users, { column: 'name', direction: 'asc' }))).toEqual(['a', 'b', 'c'])
    expect(idsOf(sortUsersForList(users, { column: 'name', direction: 'desc' }))).toEqual(['c', 'b', 'a'])
  })

  it('sorts emails alphabetically', () => {
    const users = [user({ id: 'z', email: 'zed@example.com' }), user({ id: 'a', email: 'amy@example.com' })]

    expect(idsOf(sortUsersForList(users, { column: 'email', direction: 'asc' }))).toEqual(['a', 'z'])
  })

  it('sorts active users before inactive users in ascending status order', () => {
    const users = [user({ id: 'inactive', active: false }), user({ id: 'active', active: true })]

    expect(idsOf(sortUsersForList(users, { column: 'status', direction: 'asc' }))).toEqual(['active', 'inactive'])
    expect(idsOf(sortUsersForList(users, { column: 'status', direction: 'desc' }))).toEqual(['inactive', 'active'])
  })

  it('orders users that compare equal newest first', () => {
    const users = [user({ id: 'older', name: 'Same', createdAt: 100 }), user({ id: 'newer', name: 'Same', createdAt: 200 })]

    expect(idsOf(sortUsersForList(users, { column: 'name', direction: 'asc' }))).toEqual(['newer', 'older'])
  })

  it('does not reorder the given users array', () => {
    const users = [user({ id: 'oldest', createdAt: 100 }), user({ id: 'newest', createdAt: 300 })]

    sortUsersForList(users, defaultUserListSortOrder)

    expect(idsOf(users)).toEqual(['oldest', 'newest'])
  })

  it('flips the direction when the sorted column is clicked again', () => {
    expect(nextUserListSortOrder({ column: 'name', direction: 'asc' }, 'name')).toEqual({ column: 'name', direction: 'desc' })
  })

  it('starts every newly clicked column ascending, the creation date included', () => {
    expect(nextUserListSortOrder(defaultUserListSortOrder, 'email')).toEqual({ column: 'email', direction: 'asc' })
    expect(nextUserListSortOrder({ column: 'email', direction: 'asc' }, 'createdAt')).toEqual({ column: 'createdAt', direction: 'asc' })
  })
})
