import React, { useEffect, useMemo, useState } from 'react'
import { Chip, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, TableSortLabel } from '@mui/material'
import { useAtomValue, useSetAtom } from 'jotai'
import { dateStringFromUnixTime } from '@hatsuportal/common'
import { useEntityServiceContext } from 'infrastructure/hooks/useEntityServiceContext'
import { UserViewModel } from 'ui/entities/user/model/UserViewModel'
import { authAtom } from 'ui/entities/user/state/authAtom'
import { errorAtom } from 'ui/shared/state/errorAtom'
import { useRedirectToFrontPageIfNotAdmin } from 'ui/shared/hooks/useRedirect'
import LoadingSkeleton from 'ui/shared/ui/LoadingSkeleton/LoadingSkeleton'
import {
  defaultUserListSortOrder,
  nextUserListSortOrder,
  sortUsersForList,
  type UserListSortColumn,
  type UserListSortOrder
} from 'ui/entities/user/model/userListSorting'

/** Columns without a `sortColumn` are not sortable. */
const userListColumns: { label: string; sortColumn?: UserListSortColumn }[] = [
  { label: 'Name', sortColumn: 'name' },
  { label: 'Email', sortColumn: 'email' },
  { label: 'Roles' },
  { label: 'Status', sortColumn: 'status' },
  { label: 'Account created', sortColumn: 'createdAt' }
]

const UsersPage: React.FC = () => {
  useRedirectToFrontPageIfNotAdmin()

  const entityServiceContext = useEntityServiceContext()
  const authState = useAtomValue(authAtom)
  const setError = useSetAtom(errorAtom)
  const [users, setUsers] = useState<UserViewModel[]>([])
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [sortOrder, setSortOrder] = useState<UserListSortOrder>(defaultUserListSortOrder)
  const sortedUsers = useMemo(() => sortUsersForList(users, sortOrder), [users, sortOrder])

  const loggedInUserIsAdmin = authState.loggedIn && UserViewModel.isAdmin(authState.user) === true

  useEffect(() => {
    // Non-admins are being redirected; fetching would only produce a 403 error message.
    if (!loggedInUserIsAdmin) {
      return
    }
    const controller = new AbortController()
    entityServiceContext.userService
      .findAll({ signal: controller.signal })
      .then((allUsers) => {
        setUsers(allUsers)
        setLoadingUsers(false)
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return
        }
        setError(error)
        setLoadingUsers(false)
      })
    return () => {
      controller.abort()
    }
  }, [loggedInUserIsAdmin, entityServiceContext.userService, setError])

  if (loadingUsers) {
    return <LoadingSkeleton skeletonProps={{ height: '20em', sx: { margin: '3em' } }} />
  }

  return (
    <TableContainer component={Paper} sx={{ margin: '1em' }}>
      <Table size="small" aria-label="Users">
        <TableHead>
          <TableRow>
            {userListColumns.map(({ label, sortColumn }) => {
              if (sortColumn === undefined) {
                return <TableCell key={label}>{label}</TableCell>
              }
              const sortedByThisColumn = sortOrder.column === sortColumn
              return (
                <TableCell key={label} sortDirection={sortedByThisColumn ? sortOrder.direction : false}>
                  <TableSortLabel
                    active={sortedByThisColumn}
                    direction={sortedByThisColumn ? sortOrder.direction : 'asc'}
                    onClick={() => setSortOrder((currentSortOrder) => nextUserListSortOrder(currentSortOrder, sortColumn))}
                  >
                    {label}
                  </TableSortLabel>
                </TableCell>
              )
            })}
          </TableRow>
        </TableHead>
        <TableBody>
          {sortedUsers.map((user) => (
            <TableRow key={user.id}>
              <TableCell>{user.name}</TableCell>
              <TableCell>{user.email}</TableCell>
              <TableCell>{user.roles.join(', ')}</TableCell>
              <TableCell>
                <Chip size="small" label={user.active ? 'Active' : 'Inactive'} color={user.active ? 'success' : 'default'} />
              </TableCell>
              <TableCell>{dateStringFromUnixTime(user.createdAt)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  )
}

export default UsersPage
