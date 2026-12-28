import { useEffect, useRef, useState } from 'react'
import { listUsers } from '@/api/adminApi'
import { toApiError } from '@/api/errors'
import type { AdminUser, ListStatus } from '@/types/admin'

interface ListState {
  users: AdminUser[]
  token: string | null
  isLoading: boolean
  isLoadingMore: boolean
  error: string | null
}

const initial: ListState = { users: [], token: null, isLoading: true, isLoadingMore: false, error: null }

export function useUserList(status: ListStatus) {
  const [state, setState] = useState(initial)
  // Bumped to fetch the first page again.
  const [attempt, setAttempt] = useState(0)
  // Only the latest first-page request, and its later pages, may change the list.
  const request = useRef(0)

  useEffect(() => {
    const id = ++request.current
    listUsers(status).then(
      (page) => {
        if (id !== request.current) return
        setState({ ...initial, users: page.items, token: page.continuationToken, isLoading: false })
      },
      (error: unknown) => {
        if (id !== request.current) return
        setState({ ...initial, isLoading: false, error: toApiError(error).message })
      },
    )
  }, [status, attempt])

  const reload = () => {
    setState(initial)
    setAttempt((value) => value + 1)
  }

  const loadMore = async () => {
    if (!state.token || state.isLoadingMore) return
    const id = request.current
    setState((current) => ({ ...current, isLoadingMore: true, error: null }))
    try {
      const page = await listUsers(status, state.token)
      if (id !== request.current) return
      setState((current) => {
        const known = new Set(current.users.map((user) => user.userId))
        return {
          ...current,
          users: [...current.users, ...page.items.filter((user) => !known.has(user.userId))],
          token: page.continuationToken,
          isLoadingMore: false,
        }
      })
    } catch (error) {
      if (id !== request.current) return
      setState((current) => ({ ...current, isLoadingMore: false, error: toApiError(error).message }))
    }
  }

  // Used when a user has moved to another status.
  const drop = (userId: string) =>
    setState((current) => ({ ...current, users: current.users.filter((user) => user.userId !== userId) }))

  // Used when a user changed but stays in this list.
  const update = (changed: AdminUser) =>
    setState((current) => ({
      ...current,
      users: current.users.map((user) => (user.userId === changed.userId ? changed : user)),
    }))

  return { ...state, hasMore: state.token !== null, reload, loadMore, drop, update }
}
