import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Booking, CabType, Driver } from "../backend.d";
import { T } from "../backend.d";
import { useActor } from "./useActor";

export { T };
export type { Booking, CabType, Driver };

export function useGetAllCabTypes() {
  const { actor, isFetching } = useActor();
  return useQuery<CabType[]>({
    queryKey: ["cabTypes"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllCabTypes();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllDrivers() {
  const { actor, isFetching } = useActor();
  return useQuery<Driver[]>({
    queryKey: ["drivers"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllDrivers();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetAllBookings() {
  const { actor, isFetching } = useActor();
  return useQuery<Booking[]>({
    queryKey: ["allBookings"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getAllBookings();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useGetBookingsByPhone(phone: string) {
  const { actor, isFetching } = useActor();
  return useQuery<Booking[]>({
    queryKey: ["bookingsByPhone", phone],
    queryFn: async () => {
      if (!actor || !phone) return [];
      return actor.getBookingsByPhone(phone);
    },
    enabled: !!actor && !isFetching && phone.length > 0,
  });
}

export function useIsCallerAdmin() {
  const { actor, isFetching } = useActor();
  return useQuery<boolean>({
    queryKey: ["isAdmin"],
    queryFn: async () => {
      if (!actor) return false;
      return actor.isCallerAdmin();
    },
    enabled: !!actor && !isFetching,
  });
}

export function useEstimateFare(cabTypeId: bigint | null, distance: number) {
  const { actor, isFetching } = useActor();
  return useQuery<number | null>({
    queryKey: ["estimateFare", cabTypeId?.toString(), distance],
    queryFn: async () => {
      if (!actor || cabTypeId === null) return null;
      return actor.estimateFare(cabTypeId, distance);
    },
    enabled: !!actor && !isFetching && cabTypeId !== null && distance > 0,
  });
}

export function useCreateBooking() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data: {
      customerName: string;
      customerPhone: string;
      pickupLocation: string;
      dropLocation: string;
      dateTime: string;
      cabTypeId: bigint;
      estimatedFare: number;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.createBooking(
        data.customerName,
        data.customerPhone,
        data.pickupLocation,
        data.dropLocation,
        data.dateTime,
        data.cabTypeId,
        data.estimatedFare,
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allBookings"] });
    },
  });
}

export function useUpdateBookingStatus() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      bookingId,
      status,
    }: {
      bookingId: bigint;
      status: T;
    }) => {
      if (!actor) throw new Error("Not connected");
      return actor.updateBookingStatus(bookingId, status);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["allBookings"] });
    },
  });
}
