import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Car,
  CheckCircle,
  Loader2,
  MapPin,
  Navigation,
  Phone,
  Sparkles,
  Star,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  useCreateBooking,
  useEstimateFare,
  useGetAllCabTypes,
} from "../hooks/useQueries";
import type { CabType } from "../hooks/useQueries";

type Step = 1 | 2 | 3;

interface TripDetails {
  pickupLocation: string;
  dropLocation: string;
  dateTime: string;
  distance: number;
}

interface PersonalDetails {
  customerName: string;
  customerPhone: string;
}

const steps = [
  { num: 1, label: "Trip Details", icon: <Navigation className="w-4 h-4" /> },
  { num: 2, label: "Choose Cab", icon: <Car className="w-4 h-4" /> },
  { num: 3, label: "Confirm", icon: <CheckCircle className="w-4 h-4" /> },
];

const cabIcons: Record<string, React.ReactNode> = {
  economy: <Car className="w-7 h-7" />,
  comfort: <Car className="w-7 h-7" />,
  premium: <Sparkles className="w-7 h-7" />,
  suv: <Car className="w-7 h-7" />,
};

function getCabIcon(name: string) {
  const key = name.toLowerCase();
  for (const [k, v] of Object.entries(cabIcons)) {
    if (key.includes(k)) return v;
  }
  return <Car className="w-7 h-7" />;
}

const slideVariants = {
  enter: (direction: number) => ({
    x: direction > 0 ? 60 : -60,
    opacity: 0,
  }),
  center: { x: 0, opacity: 1 },
  exit: (direction: number) => ({
    x: direction < 0 ? 60 : -60,
    opacity: 0,
  }),
};

function FareDisplay({
  cabTypeId,
  distance,
}: { cabTypeId: bigint; distance: number }) {
  const { data: fare, isLoading } = useEstimateFare(cabTypeId, distance);
  if (isLoading) return <Skeleton className="h-5 w-16 inline-block" />;
  if (fare === null || fare === undefined) return <span>—</span>;
  return <span className="font-bold text-primary">${fare.toFixed(2)}</span>;
}

export function BookPage() {
  const [step, setStep] = useState<Step>(1);
  const [direction, setDirection] = useState(1);
  const [tripDetails, setTripDetails] = useState<TripDetails>({
    pickupLocation: "",
    dropLocation: "",
    dateTime: "",
    distance: 10,
  });
  const [selectedCab, setSelectedCab] = useState<CabType | null>(null);
  const [personal, setPersonal] = useState<PersonalDetails>({
    customerName: "",
    customerPhone: "",
  });
  const [bookingId, setBookingId] = useState<bigint | null>(null);

  const { data: cabTypes, isLoading: cabLoading } = useGetAllCabTypes();
  const { mutateAsync: createBooking, isPending } = useCreateBooking();

  const goTo = (nextStep: Step) => {
    setDirection(nextStep > step ? 1 : -1);
    setStep(nextStep);
  };

  const handleStep1Next = () => {
    if (!tripDetails.pickupLocation.trim()) {
      toast.error("Please enter a pickup location");
      return;
    }
    if (!tripDetails.dropLocation.trim()) {
      toast.error("Please enter a drop-off location");
      return;
    }
    if (!tripDetails.dateTime) {
      toast.error("Please select a date and time");
      return;
    }
    if (tripDetails.distance <= 0) {
      toast.error("Please enter a valid distance");
      return;
    }
    goTo(2);
  };

  const handleStep2Next = () => {
    if (!selectedCab) {
      toast.error("Please select a cab type");
      return;
    }
    goTo(3);
  };

  const handleSubmit = async () => {
    if (!personal.customerName.trim()) {
      toast.error("Please enter your name");
      return;
    }
    if (!personal.customerPhone.trim()) {
      toast.error("Please enter your phone number");
      return;
    }
    if (!selectedCab) return;

    try {
      // Get fare estimate
      let fare =
        selectedCab.basePrice + selectedCab.pricePerKm * tripDetails.distance;

      const id = await createBooking({
        customerName: personal.customerName,
        customerPhone: personal.customerPhone,
        pickupLocation: tripDetails.pickupLocation,
        dropLocation: tripDetails.dropLocation,
        dateTime: tripDetails.dateTime,
        cabTypeId: selectedCab.id,
        estimatedFare: fare,
      });
      setBookingId(id);
      toast.success("Booking confirmed!");
    } catch {
      toast.error("Failed to create booking. Please try again.");
    }
  };

  // Success screen
  if (bookingId !== null) {
    return (
      <div className="min-h-screen pt-24 pb-16 flex items-center justify-center px-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="max-w-lg w-full"
        >
          <Card className="border-primary/30 bg-card gold-border overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-1 bg-gold-gradient" />
            <CardContent className="p-8 text-center">
              <div className="w-20 h-20 rounded-full bg-primary/10 border-2 border-primary/30 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-10 h-10 text-primary" />
              </div>
              <h2 className="font-display font-black text-3xl text-foreground mb-2">
                Booking Confirmed!
              </h2>
              <p className="text-muted-foreground mb-6">
                Your ride has been booked successfully.
              </p>

              <div className="bg-secondary rounded-xl p-4 mb-6 text-left space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Booking ID</span>
                  <span className="font-bold text-primary font-mono">
                    #{bookingId.toString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Pickup</span>
                  <span className="text-foreground font-medium truncate max-w-[200px]">
                    {tripDetails.pickupLocation}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Drop-off</span>
                  <span className="text-foreground font-medium truncate max-w-[200px]">
                    {tripDetails.dropLocation}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Date & Time</span>
                  <span className="text-foreground font-medium">
                    {new Date(tripDetails.dateTime).toLocaleString()}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Cab Type</span>
                  <span className="text-foreground font-medium">
                    {selectedCab?.name}
                  </span>
                </div>
                <div className="flex justify-between text-sm border-t border-border pt-3 mt-1">
                  <span className="text-muted-foreground font-medium">
                    Est. Fare
                  </span>
                  <span className="font-bold text-primary text-base">
                    $
                    {(selectedCab
                      ? selectedCab.basePrice +
                        selectedCab.pricePerKm * tripDetails.distance
                      : 0
                    ).toFixed(2)}
                  </span>
                </div>
              </div>

              <p className="text-xs text-muted-foreground mb-6">
                Save your booking ID to track your ride status.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <Button
                  asChild
                  className="flex-1 bg-gold-gradient text-background font-bold"
                >
                  <Link to="/">Back to Home</Link>
                </Button>
                <Button asChild variant="outline" className="flex-1">
                  <Link to="/my-bookings">Track Booking</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <Badge
            variant="outline"
            className="mb-3 border-primary/30 bg-primary/10 text-primary"
          >
            Book a Ride
          </Badge>
          <h1 className="font-display font-black text-4xl text-foreground">
            Plan Your <span className="text-gradient-gold">Journey</span>
          </h1>
        </div>

        {/* Step Progress */}
        <div className="flex items-center justify-center mb-10 gap-0">
          {steps.map((s, i) => (
            <div key={s.num} className="flex items-center">
              <div className="flex flex-col items-center gap-1.5">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all duration-300 ${
                    step === s.num
                      ? "step-active shadow-gold"
                      : step > s.num
                        ? "step-complete"
                        : "step-inactive"
                  }`}
                >
                  {step > s.num ? <CheckCircle className="w-4 h-4" /> : s.icon}
                </div>
                <span
                  className={`text-xs font-medium transition-colors ${
                    step >= s.num ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {s.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div
                  className={`w-20 h-px mx-2 mb-5 transition-all duration-500 ${
                    step > s.num ? "bg-primary/50" : "bg-border"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step Content */}
        <Card className="border-border bg-card overflow-hidden relative">
          <div className="absolute inset-x-0 top-0 h-1 bg-gold-gradient" />
          <CardContent className="p-6 md:p-8">
            <AnimatePresence mode="wait" custom={direction}>
              {/* Step 1: Trip Details */}
              {step === 1 && (
                <motion.div
                  key="step1"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                >
                  <h2 className="font-display font-bold text-xl text-foreground mb-6 flex items-center gap-2">
                    <Navigation className="w-5 h-5 text-primary" />
                    Trip Details
                  </h2>
                  <div className="space-y-5">
                    <div className="space-y-2">
                      <Label htmlFor="pickup" className="text-sm font-medium">
                        <MapPin className="w-3.5 h-3.5 inline mr-1.5 text-primary" />
                        Pickup Location
                      </Label>
                      <Input
                        id="pickup"
                        placeholder="Enter pickup address"
                        value={tripDetails.pickupLocation}
                        onChange={(e) =>
                          setTripDetails((p) => ({
                            ...p,
                            pickupLocation: e.target.value,
                          }))
                        }
                        className="bg-secondary border-border focus:border-primary/50 h-11"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="dropoff" className="text-sm font-medium">
                        <MapPin className="w-3.5 h-3.5 inline mr-1.5 text-primary" />
                        Drop-off Location
                      </Label>
                      <Input
                        id="dropoff"
                        placeholder="Enter drop-off address"
                        value={tripDetails.dropLocation}
                        onChange={(e) =>
                          setTripDetails((p) => ({
                            ...p,
                            dropLocation: e.target.value,
                          }))
                        }
                        className="bg-secondary border-border focus:border-primary/50 h-11"
                      />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <Label
                          htmlFor="datetime"
                          className="text-sm font-medium"
                        >
                          <Calendar className="w-3.5 h-3.5 inline mr-1.5 text-primary" />
                          Date & Time
                        </Label>
                        <Input
                          id="datetime"
                          type="datetime-local"
                          value={tripDetails.dateTime}
                          onChange={(e) =>
                            setTripDetails((p) => ({
                              ...p,
                              dateTime: e.target.value,
                            }))
                          }
                          className="bg-secondary border-border focus:border-primary/50 h-11"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label
                          htmlFor="distance"
                          className="text-sm font-medium"
                        >
                          <Navigation className="w-3.5 h-3.5 inline mr-1.5 text-primary" />
                          Distance (km)
                        </Label>
                        <Input
                          id="distance"
                          type="number"
                          min="1"
                          step="0.1"
                          value={tripDetails.distance}
                          onChange={(e) =>
                            setTripDetails((p) => ({
                              ...p,
                              distance: Number.parseFloat(e.target.value) || 0,
                            }))
                          }
                          className="bg-secondary border-border focus:border-primary/50 h-11"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="mt-8 flex justify-end">
                    <Button
                      onClick={handleStep1Next}
                      className="bg-gold-gradient text-background font-bold px-8 h-11 hover:opacity-90 transition-opacity group"
                    >
                      Next Step
                      <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* Step 2: Choose Cab */}
              {step === 2 && (
                <motion.div
                  key="step2"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                >
                  <h2 className="font-display font-bold text-xl text-foreground mb-2 flex items-center gap-2">
                    <Car className="w-5 h-5 text-primary" />
                    Choose Your Cab
                  </h2>
                  <p className="text-sm text-muted-foreground mb-6">
                    Fares estimated for{" "}
                    <span className="text-primary font-semibold">
                      {tripDetails.distance} km
                    </span>{" "}
                    journey
                  </p>

                  {cabLoading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[1, 2, 3, 4].map((i) => (
                        <Skeleton key={i} className="h-32 rounded-xl" />
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {(
                        cabTypes ?? [
                          {
                            id: BigInt(1),
                            name: "Economy",
                            basePrice: 5,
                            pricePerKm: 1.2,
                          },
                          {
                            id: BigInt(2),
                            name: "Comfort",
                            basePrice: 8,
                            pricePerKm: 1.8,
                          },
                          {
                            id: BigInt(3),
                            name: "Premium",
                            basePrice: 15,
                            pricePerKm: 3.0,
                          },
                          {
                            id: BigInt(4),
                            name: "SUV",
                            basePrice: 12,
                            pricePerKm: 2.5,
                          },
                        ]
                      ).map((cab) => {
                        const isSelected = selectedCab?.id === cab.id;
                        return (
                          <button
                            type="button"
                            key={String(cab.id)}
                            onClick={() => setSelectedCab(cab)}
                            className={`w-full text-left p-4 rounded-xl border transition-all duration-200 ${
                              isSelected
                                ? "border-primary bg-primary/10 shadow-gold"
                                : "border-border bg-secondary hover:border-primary/30 hover:bg-secondary/80"
                            }`}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex items-center gap-3">
                                <div
                                  className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors ${
                                    isSelected
                                      ? "bg-primary/20 text-primary"
                                      : "bg-muted text-muted-foreground"
                                  }`}
                                >
                                  {getCabIcon(cab.name)}
                                </div>
                                <div>
                                  <div className="font-display font-bold text-base text-foreground">
                                    {cab.name}
                                  </div>
                                  <div className="text-xs text-muted-foreground">
                                    Base: ${cab.basePrice} + ${cab.pricePerKm}
                                    /km
                                  </div>
                                </div>
                              </div>
                              {isSelected && (
                                <CheckCircle className="w-5 h-5 text-primary flex-shrink-0" />
                              )}
                            </div>
                            <div className="mt-3 flex items-center justify-between">
                              <span className="text-xs text-muted-foreground">
                                Est. Fare
                              </span>
                              <FareDisplay
                                cabTypeId={cab.id}
                                distance={tripDetails.distance}
                              />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-8 flex justify-between">
                    <Button
                      variant="outline"
                      onClick={() => goTo(1)}
                      className="px-6 h-11 border-border hover:bg-secondary"
                    >
                      <ArrowLeft className="mr-2 w-4 h-4" />
                      Back
                    </Button>
                    <Button
                      onClick={handleStep2Next}
                      className="bg-gold-gradient text-background font-bold px-8 h-11 hover:opacity-90 transition-opacity group"
                    >
                      Next Step
                      <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* Step 3: Confirm */}
              {step === 3 && (
                <motion.div
                  key="step3"
                  custom={direction}
                  variants={slideVariants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.3, ease: "easeInOut" }}
                >
                  <h2 className="font-display font-bold text-xl text-foreground mb-6 flex items-center gap-2">
                    <User className="w-5 h-5 text-primary" />
                    Your Details & Confirm
                  </h2>

                  <div className="space-y-5 mb-6">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        <User className="w-3.5 h-3.5 inline mr-1.5 text-primary" />
                        Full Name
                      </Label>
                      <Input
                        placeholder="Your full name"
                        value={personal.customerName}
                        onChange={(e) =>
                          setPersonal((p) => ({
                            ...p,
                            customerName: e.target.value,
                          }))
                        }
                        className="bg-secondary border-border focus:border-primary/50 h-11"
                        autoComplete="name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium">
                        <Phone className="w-3.5 h-3.5 inline mr-1.5 text-primary" />
                        Phone Number
                      </Label>
                      <Input
                        type="tel"
                        placeholder="Your phone number"
                        value={personal.customerPhone}
                        onChange={(e) =>
                          setPersonal((p) => ({
                            ...p,
                            customerPhone: e.target.value,
                          }))
                        }
                        className="bg-secondary border-border focus:border-primary/50 h-11"
                        autoComplete="tel"
                      />
                    </div>
                  </div>

                  {/* Summary */}
                  <div className="bg-secondary rounded-xl p-4 space-y-3 mb-6">
                    <h3 className="font-display font-semibold text-sm text-foreground uppercase tracking-wider">
                      Trip Summary
                    </h3>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <span className="text-muted-foreground">Pickup</span>
                      <span className="text-foreground font-medium text-right">
                        {tripDetails.pickupLocation}
                      </span>
                      <span className="text-muted-foreground">Drop-off</span>
                      <span className="text-foreground font-medium text-right">
                        {tripDetails.dropLocation}
                      </span>
                      <span className="text-muted-foreground">Date & Time</span>
                      <span className="text-foreground font-medium text-right">
                        {new Date(tripDetails.dateTime).toLocaleString()}
                      </span>
                      <span className="text-muted-foreground">Distance</span>
                      <span className="text-foreground font-medium text-right">
                        {tripDetails.distance} km
                      </span>
                      <span className="text-muted-foreground">Cab Type</span>
                      <span className="text-foreground font-medium text-right">
                        {selectedCab?.name}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-3 border-t border-border">
                      <span className="font-semibold text-foreground">
                        Estimated Fare
                      </span>
                      <span className="font-black text-xl text-primary">
                        $
                        {selectedCab
                          ? (
                              selectedCab.basePrice +
                              selectedCab.pricePerKm * tripDetails.distance
                            ).toFixed(2)
                          : "0.00"}
                      </span>
                    </div>
                  </div>

                  <div className="flex justify-between">
                    <Button
                      variant="outline"
                      onClick={() => goTo(2)}
                      className="px-6 h-11 border-border hover:bg-secondary"
                      disabled={isPending}
                    >
                      <ArrowLeft className="mr-2 w-4 h-4" />
                      Back
                    </Button>
                    <Button
                      onClick={handleSubmit}
                      disabled={isPending}
                      className="bg-gold-gradient text-background font-bold px-8 h-11 hover:opacity-90 transition-opacity"
                    >
                      {isPending ? (
                        <>
                          <Loader2 className="mr-2 w-4 h-4 animate-spin" />
                          Confirming...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="mr-2 w-4 h-4" />
                          Confirm Booking
                        </>
                      )}
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
