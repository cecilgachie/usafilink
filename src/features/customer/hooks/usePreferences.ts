import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { getPreferences, savePreferences } from '../data/samplePreferences'

const KEY = ['customer', 'preferences']

export const usePreferences = () => useQuery({ queryKey: KEY, queryFn: getPreferences })

export function useSavePreferences() {
  const qc = useQueryClient()
  return useMutation({ mutationFn: savePreferences, onSuccess: (fresh) => qc.setQueryData(KEY, fresh) })
}