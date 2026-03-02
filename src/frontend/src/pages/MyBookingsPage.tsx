import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useQuery } from "@tanstack/react-query";
import {
  Calendar,
  Car,
  DollarSign,
  Hash,
  Inbox,
  MapPin,
  Phone,
  Search,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { T } from "../backend.d";
import { useActor } from "../hooks/useActor";
import { useGetAllCabTypes } from "../hooks/useQueries";

function useSearchBookingsByPhone(phone: string, enabled: boolean) {
  const { actor, isFetching } = useActor();
  return useQuery({
    queryKey: ["bookingsByPhone", phone],
    queryFn: async () => {
      if (!actor || !phone) return [];
      return actor.getBookingsByPhone(phone);
    },
    enabled: !!actor && !isFetching && enabled && phone.length > 0,
  });
}

const statusConfig: Record<T, { label: string; className: string }> = {
  [T.pending]: {
    label: "Pending",
    className: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  },
  [T.confirmed]: {
    label: "Confirmed",
    className: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  },
  [T.inProgress]: {
    label: "In Progress",
    className: "bg-purple-500/15 text-purple-400 border-purple-500/30",
  },
  [T.completed]: {
    label: "Completed",
    className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  [T.cancelled]: {
    label: "Cancelled",
    className: "bg-red-500/15 text-red-400 border-red-500/30",
  },
};

function getStatusConfig(status: T) {
  return (
    statusConfig[status] ?? {
      label: status,
      className: "bg-secondary text-muted-foreground border-border",
    }
  );
}

export function MyBookingsPage() {
  const [phoneInput, setPhoneInput] = useState("");
  const [searchPhone, setSearchPhone] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  const { data: bookings, isLoading } = useSearchBookingsByPhone(
    searchPhone,
    hasSearched,
  );
  const { data: cabTypes } = useGetAllCabTypes();

  const getCabName = (cabTypeId: bigint) => {
    if (!cabTypes) return `Cab #${cabTypeId}`;
    const cab = cabTypes.find((c) => c.id === cabTypeId);
    return cab?.name ?? `Cab #${cabTypeId}`;
  };

  const handleSearch = () => {
    if (!phoneInput.trim()) return;
    setSearchPhone(phoneInput.trim());
    setHasSearched(true);
  };

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <Badge
            variant="outline"
            className="mb-3 border-primary/30 bg-primary/10 text-primary"
          >
            My Bookings
          </Badge>
          <h1 className="font-display font-black text-4xl text-foreground">
            Track Your <span className="text-gradient-gold">Rides</span>
          </h1>
          <p className="text-muted-foreground mt-3">
            Enter your phone number to view all your bookings.
          </p>
        </div>

        {/* Search */}
        <Card className="border-border bg-card mb-8 relative overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-1 bg-gold-gradient" />
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 space-y-1.5">
                <Label htmlFor="phone-search" className="text-sm font-medium">
                  <Phone className="w-3.5 h-3.5 inline mr-1.5 text-primary" />
                  Phone Number
                </Label>
                <Input
                  id="phone-search"
                  type="tel"
                  placeholder="Enter your phone number"
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  className="bg-secondary border-border focus:border-primary/50 h-11"
                  autoComplete="tel"
                />
              </div>
              <div className="flex items-end">
                <Button
                  onClick={handleSearch}
                  className="w-full sm:w-auto h-11 bg-gold-gradient text-background font-bold px-6 hover:opacity-90 transition-opacity"
                >
                  <Search className="mr-2 w-4 h-4" />
                  Search
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results */}
        <AnimatePresence mode="wait">
          {!hasSearched && (
            <motion.div
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-16 text-muted-foreground"
            >
              <Phone className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p className="text-sm">
                Enter your phone number to search for your bookings
              </p>
            </motion.div>
          )}

          {hasSearched && isLoading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-36 rounded-xl" />
              ))}
            </motion.div>
          )}

          {hasSearched && !isLoading && bookings?.length === 0 && (
            <motion.div
              key="empty"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="text-center py-16"
            >
              <div className="w-20 h-20 rounded-full bg-secondary border border-border flex items-center justify-center mx-auto mb-5">
                <Inbox className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="font-display font-bold text-lg text-foreground mb-2">
                No Bookings Found
              </h3>
              <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                No bookings were found for this phone number. Double-check the
                number or book a new ride.
              </p>
              <Button
                asChild
                className="mt-6 bg-gold-gradient text-background font-bold"
              >
                <a href="/book">Book a Ride</a>
              </Button>
            </motion.div>
          )}

          {hasSearched && !isLoading && bookings && bookings.length > 0 && (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-4"
            >
              <p className="text-sm text-muted-foreground">
                Found{" "}
                <span className="text-primary font-semibold">
                  {bookings.length}
                </span>{" "}
                booking{bookings.length !== 1 ? "s" : ""}
              </p>
              {bookings.map((booking, i) => {
                const sc = getStatusConfig(booking.status);
                return (
                  <motion.div
                    key={String(booking.id)}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.06 }}
                  >
                    <Card className="border-border bg-card hover:border-primary/20 transition-all duration-300">
                      <CardContent className="p-5">
                        <div className="flex items-start justify-between mb-4 gap-3">
                          <div className="flex items-center gap-2">
                            <Hash className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                            <span className="font-mono font-bold text-foreground text-sm">
                              Booking #{String(booking.id)}
                            </span>
                          </div>
                          <Badge
                            variant="outline"
                            className={`text-xs flex-shrink-0 ${sc.className}`}
                          >
                            {sc.label}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                          <div className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                            <div>
                              <div className="text-xs text-muted-foreground mb-0.5">
                                Pickup
                              </div>
                              <div className="text-foreground font-medium">
                                {booking.pickupLocation}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-accent flex-shrink-0 mt-0.5" />
                            <div>
                              <div className="text-xs text-muted-foreground mb-0.5">
                                Drop-off
                              </div>
                              <div className="text-foreground font-medium">
                                {booking.dropLocation}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Calendar className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                            <div>
                              <div className="text-xs text-muted-foreground mb-0.5">
                                Date & Time
                              </div>
                              <div className="text-foreground font-medium">
                                {new Date(booking.dateTime).toLocaleString()}
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <Car className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                            <div>
                              <div className="text-xs text-muted-foreground mb-0.5">
                                Cab Type
                              </div>
                              <div className="text-foreground font-medium">
                                {getCabName(booking.cabTypeId)}
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-border flex items-center justify-between">
                          <span className="text-xs text-muted-foreground">
                            Estimated Fare
                          </span>
                          <span className="font-bold text-lg text-primary">
                            ${booking.estimatedFare.toFixed(2)}
                          </span>
                        </div>
                      </CardContent>
                    </Card>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
