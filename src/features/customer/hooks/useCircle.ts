import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { listCircle, removeFromCircle, toggleCircle } from '../data/sampleCircle'

const KEY = ['customer', 'circle']

export const useCircle = () => useQuery({ queryKey: KEY, queryFn: listCircle })

function useCircleAction<V, R>(call: (v: V) => Promise<R>) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: call, onSuccess: () => qc.invalidateQueries({ queryKey: KEY }) })
}

export const useToggleCircle = () => useCircleAction(toggleCircle)
export const useRemoveFromCircle = () => useCircleAction(removeFromCircle)