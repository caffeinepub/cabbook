import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export type Time = bigint;
export interface Driver {
    bio: string;
    name: string;
    rating: number;
    tripsCompleted: bigint;
}
export interface Booking {
    id: bigint;
    customerName: string;
    status: T;
    customerPhone: string;
    createdAt: Time;
    createdBy: Principal;
    dropLocation: string;
    cabTypeId: bigint;
    estimatedFare: number;
    dateTime: string;
    pickupLocation: string;
}
export interface UserProfile {
    name: string;
    phone: string;
}
export interface CabType {
    id: bigint;
    name: string;
    pricePerKm: number;
    basePrice: number;
}
export enum T {
    cancelled = "cancelled",
    pending = "pending",
    completed = "completed",
    confirmed = "confirmed",
    inProgress = "inProgress"
}
export enum UserRole {
    admin = "admin",
    user = "user",
    guest = "guest"
}
export interface backendInterface {
    assignCallerUserRole(user: Principal, role: UserRole): Promise<void>;
    createBooking(customerName: string, customerPhone: string, pickupLocation: string, dropLocation: string, dateTime: string, cabTypeId: bigint, estimatedFare: number): Promise<bigint>;
    estimateFare(cabTypeId: bigint, distance: number): Promise<number | null>;
    getAllBookings(): Promise<Array<Booking>>;
    getAllCabTypes(): Promise<Array<CabType>>;
    getAllDrivers(): Promise<Array<Driver>>;
    getBooking(bookingId: bigint): Promise<Booking>;
    getBookingsByPhone(phone: string): Promise<Array<Booking>>;
    getBookingsByStatus(status: T): Promise<Array<Booking>>;
    getCallerUserProfile(): Promise<UserProfile | null>;
    getCallerUserRole(): Promise<UserRole>;
    getUserProfile(user: Principal): Promise<UserProfile | null>;
    initialize(adminToken: string, userProvidedToken: string): Promise<void>;
    isCallerAdmin(): Promise<boolean>;
    saveCallerUserProfile(profile: UserProfile): Promise<void>;
    updateBookingStatus(bookingId: bigint, status: T): Promise<void>;
}
