import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { cancelBooking, completeBooking, createBooking, disputeBooking, getBooking, listBookings } from '../data/sampleBookings'

const KEY = ['customer', 'bookings']

export const useMyBookings = () => useQuery({ queryKey: KEY, queryFn: listBookings })

export const useBooking = (id: string | undefined) =>
  useQuery({ queryKey: [...KEY, id], queryFn: () => getBooking(id!), enabled: !!id, retry: false })

function useBookingAction<V, R>(call: (v: V) => Promise<R>) {
  const qc = useQueryClient()
  return useMutation({ mutationFn: call, onSuccess: () => qc.invalidateQueries({ queryKey: KEY }) })
}

export const useCreateBooking = () => useBookingAction(createBooking)
export const useCancelBooking = () => useBookingAction(({ id, reason }: { id: string; reason: string }) => cancelBooking(id, reason))
export const useCompleteBooking = () => useBookingAction(completeBooking)
export const useDisputeBooking = () => useBookingAction(({ id, reason }: { id: string; reason: string }) => disputeBooking(id, reason))