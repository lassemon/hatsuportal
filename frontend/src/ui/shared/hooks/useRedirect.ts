import { useEffect } from 'react'
import { useAtom } from 'jotai'
import { useNavigate } from 'react-router-dom'
import { authAtom } from 'ui/entities/user/state/authAtom'
import { UserViewModel } from 'ui/entities/user/model/UserViewModel'

export const useRedirectToFrontPageIfNotLoggedIn = () => {
  const navigate = useNavigate()
  const [authState] = useAtom(authAtom)

  useEffect(() => {
    if (!authState.loggedIn) {
      navigate('/')
    }
  }, [authState.loggedIn, navigate])
}

export const useRedirectToFrontPageIfNotAdmin = () => {
  const navigate = useNavigate()
  const [authState] = useAtom(authAtom)
  const loggedInUserIsAdmin = authState.loggedIn && UserViewModel.isAdmin(authState.user) === true

  useEffect(() => {
    if (!loggedInUserIsAdmin) {
      navigate('/')
    }
  }, [loggedInUserIsAdmin, navigate])
}
