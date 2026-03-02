import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  Car,
  CheckCircle,
  Clock,
  MapPin,
  Shield,
  Sparkles,
  Star,
  Users,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";
import { useGetAllCabTypes, useGetAllDrivers } from "../hooks/useQueries";

const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  visible: { transition: { staggerChildren: 0.1 } },
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`w-3.5 h-3.5 ${
            i <= Math.floor(rating)
              ? "fill-[oklch(0.75_0.165_62)] text-[oklch(0.75_0.165_62)]"
              : "text-muted-foreground"
          }`}
        />
      ))}
    </div>
  );
}

const cabIcons: Record<string, React.ReactNode> = {
  Economy: <Car className="w-8 h-8" />,
  Comfort: <Car className="w-8 h-8" />,
  Premium: <Sparkles className="w-8 h-8" />,
  SUV: <Car className="w-8 h-8" />,
};

function getCabIcon(name: string) {
  for (const key of Object.keys(cabIcons)) {
    if (name.toLowerCase().includes(key.toLowerCase())) return cabIcons[key];
  }
  return <Car className="w-8 h-8" />;
}

const howItWorks = [
  {
    step: "01",
    icon: <MapPin className="w-6 h-6" />,
    title: "Choose Your Cab",
    desc: "Select from our fleet of economy, comfort, premium, and SUV vehicles.",
  },
  {
    step: "02",
    icon: <Clock className="w-6 h-6" />,
    title: "Enter Your Details",
    desc: "Provide pickup/dropoff locations, travel date, time, and your contact info.",
  },
  {
    step: "03",
    icon: <CheckCircle className="w-6 h-6" />,
    title: "Confirm & Ride",
    desc: "Review your booking summary, confirm, and your driver will be on the way.",
  },
];

const testimonials = [
  {
    name: "Sarah Mitchell",
    rating: 5,
    text: "Absolutely seamless experience from start to finish. The Premium cab was immaculate, and the driver was punctual and professional.",
    role: "Business Executive",
  },
  {
    name: "James Okonkwo",
    rating: 5,
    text: "Used CabBook for my airport transfer and couldn't be happier. The booking process is incredibly simple, and the fare was transparent.",
    role: "Frequent Traveler",
  },
  {
    name: "Priya Sharma",
    rating: 5,
    text: "The SUV service for our family trip was fantastic. Spacious, clean, and the driver knew all the best routes. Highly recommended!",
    role: "Family Traveler",
  },
];

export function LandingPage() {
  const { data: cabTypes, isLoading: cabLoading } = useGetAllCabTypes();
  const { data: drivers, isLoading: driversLoading } = useGetAllDrivers();

  const displayedDrivers = drivers?.slice(0, 4) ?? [];

  return (
    <div className="overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background image */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage: `url('/assets/generated/hero-bg.dim_1600x900.jpg')`,
          }}
        />
        {/* Layered overlays for depth */}
        <div className="absolute inset-0 bg-gradient-to-b from-background/80 via-background/50 to-background/95" />
        <div className="absolute inset-0 bg-gradient-to-r from-background/70 via-transparent to-background/70" />

        {/* Decorative elements */}
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] rounded-full bg-accent/8 blur-[80px] pointer-events-none" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
          <div className="max-w-3xl">
            {/* Badge */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
            >
              <Badge
                variant="outline"
                className="mb-6 inline-flex items-center gap-2 px-4 py-1.5 border-primary/30 bg-primary/10 text-primary text-xs font-medium uppercase tracking-wider"
              >
                <Zap className="w-3 h-3" />
                Premium Cab Service — Available 24/7
              </Badge>
            </motion.div>

            {/* Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.7,
                delay: 0.3,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="font-display font-black text-6xl md:text-7xl lg:text-8xl leading-[0.95] tracking-tight mb-6"
            >
              <span className="block text-foreground">Your Ride,</span>
              <span className="block text-gradient-gold">Anytime.</span>
            </motion.h1>

            {/* Sub-headline */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="text-lg md:text-xl text-muted-foreground max-w-xl leading-relaxed mb-10"
            >
              Book a professional cab in seconds. Economy to luxury — choose
              your comfort, know your fare upfront, and travel with confidence.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              className="flex flex-col sm:flex-row gap-4"
            >
              <Button
                asChild
                size="lg"
                className="bg-gold-gradient text-background font-bold text-base px-8 h-14 shadow-gold hover:opacity-90 transition-opacity group"
              >
                <Link to="/book">
                  Book a Ride
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="border-border text-foreground font-semibold text-base px-8 h-14 hover:bg-secondary/80 glass"
              >
                <Link to="/my-bookings">View My Bookings</Link>
              </Button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.9 }}
              className="flex flex-wrap gap-8 mt-14"
            >
              {[
                { value: "50K+", label: "Happy Riders" },
                { value: "4.9★", label: "Average Rating" },
                { value: "24/7", label: "Always Available" },
              ].map((stat) => (
                <div key={stat.label} className="flex flex-col">
                  <span className="font-display font-black text-2xl text-gradient-gold">
                    {stat.value}
                  </span>
                  <span className="text-xs text-muted-foreground uppercase tracking-wider mt-0.5">
                    {stat.label}
                  </span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-muted-foreground/50"
        >
          <div className="w-5 h-8 rounded-full border border-muted-foreground/20 flex justify-center pt-1.5">
            <div className="w-1 h-2 bg-primary rounded-full" />
          </div>
        </motion.div>
      </section>

      {/* Our Fleet Section */}
      <section id="fleet" className="py-24 relative">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-b from-background to-card pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.div variants={fadeUp}>
              <Badge
                variant="outline"
                className="mb-4 border-primary/30 bg-primary/10 text-primary"
              >
                Our Fleet
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="font-display font-black text-4xl md:text-5xl text-foreground"
            >
              Choose Your{" "}
              <span className="text-gradient-gold">Perfect Ride</span>
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mt-4 text-muted-foreground text-lg max-w-xl mx-auto"
            >
              From budget-friendly economy to top-tier premium — every journey
              deserves the right vehicle.
            </motion.p>
          </motion.div>

          {cabLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-56 rounded-2xl" />
              ))}
            </div>
          ) : (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              variants={stagger}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {(cabTypes && cabTypes.length > 0
                ? cabTypes
                : [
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
              ).map((cab) => (
                <motion.div key={String(cab.id)} variants={fadeUp}>
                  <Card className="group relative overflow-hidden border-border bg-card hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 cursor-pointer gold-border hover:shadow-card-hover h-full">
                    <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <CardContent className="p-6 relative">
                      <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-5 text-primary group-hover:scale-110 transition-transform duration-300">
                        {getCabIcon(cab.name)}
                      </div>
                      <h3 className="font-display font-bold text-xl text-foreground mb-2">
                        {cab.name}
                      </h3>
                      <div className="space-y-1.5 mb-4">
                        <div className="flex items-baseline justify-between">
                          <span className="text-xs text-muted-foreground uppercase tracking-wider">
                            Base Price
                          </span>
                          <span className="font-semibold text-foreground">
                            ${cab.basePrice.toFixed(2)}
                          </span>
                        </div>
                        <div className="flex items-baseline justify-between">
                          <span className="text-xs text-muted-foreground uppercase tracking-wider">
                            Per km
                          </span>
                          <span className="font-semibold text-primary">
                            ${cab.pricePerKm.toFixed(2)}
                          </span>
                        </div>
                      </div>
                      <Button
                        asChild
                        size="sm"
                        className="w-full bg-secondary hover:bg-primary/20 text-foreground hover:text-primary border border-border hover:border-primary/40 transition-all duration-200"
                      >
                        <Link to="/book">Book Now</Link>
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 bg-card relative">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-primary/5 rounded-full blur-[100px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.div variants={fadeUp}>
              <Badge
                variant="outline"
                className="mb-4 border-primary/30 bg-primary/10 text-primary"
              >
                Simple Process
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="font-display font-black text-4xl md:text-5xl text-foreground"
            >
              How It <span className="text-gradient-gold">Works</span>
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 relative"
          >
            {/* Connector line */}
            <div className="hidden md:block absolute top-12 left-1/3 right-1/3 h-px border-t border-dashed border-primary/20" />

            {howItWorks.map((step, i) => (
              <motion.div
                key={step.step}
                variants={fadeUp}
                className="relative flex flex-col items-center text-center"
              >
                <div className="relative mb-6">
                  <div className="w-20 h-20 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary relative z-10">
                    {step.icon}
                  </div>
                  <div className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-gold-gradient flex items-center justify-center text-background text-xs font-black font-display">
                    {i + 1}
                  </div>
                </div>
                <h3 className="font-display font-bold text-xl text-foreground mb-3">
                  {step.title}
                </h3>
                <p className="text-muted-foreground text-sm leading-relaxed max-w-xs">
                  {step.desc}
                </p>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="flex justify-center mt-12"
          >
            <Button
              asChild
              size="lg"
              className="bg-gold-gradient text-background font-bold h-12 px-8 shadow-gold hover:opacity-90 transition-opacity group"
            >
              <Link to="/book">
                Start Your Booking
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
            </Button>
          </motion.div>
        </div>
      </section>

      {/* Our Drivers */}
      <section id="drivers" className="py-24 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.div variants={fadeUp}>
              <Badge
                variant="outline"
                className="mb-4 border-primary/30 bg-primary/10 text-primary"
              >
                Our Team
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="font-display font-black text-4xl md:text-5xl text-foreground"
            >
              Professional <span className="text-gradient-gold">Drivers</span>
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="mt-4 text-muted-foreground text-lg max-w-xl mx-auto"
            >
              Every driver is background-checked, professionally trained, and
              dedicated to your safety.
            </motion.p>
          </motion.div>

          {driversLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <Skeleton key={i} className="h-64 rounded-2xl" />
              ))}
            </div>
          ) : (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-60px" }}
              variants={stagger}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {(displayedDrivers.length > 0
                ? displayedDrivers
                : [
                    {
                      name: "Michael Torres",
                      rating: 4.9,
                      tripsCompleted: BigInt(1247),
                      bio: "10 years of safe driving with a passion for punctuality.",
                    },
                    {
                      name: "Aisha Patel",
                      rating: 4.8,
                      tripsCompleted: BigInt(892),
                      bio: "Customer-first approach with extensive city knowledge.",
                    },
                    {
                      name: "David Chen",
                      rating: 4.9,
                      tripsCompleted: BigInt(1530),
                      bio: "Airport specialist with premium vehicle expertise.",
                    },
                    {
                      name: "Grace Osei",
                      rating: 5.0,
                      tripsCompleted: BigInt(643),
                      bio: "Luxury driver certified for corporate travel needs.",
                    },
                  ]
              ).map((driver) => (
                <motion.div key={driver.name} variants={fadeUp}>
                  <Card className="border-border bg-card hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 hover:shadow-card-hover h-full">
                    <CardContent className="p-6">
                      <div className="flex flex-col items-center text-center">
                        <div className="w-16 h-16 rounded-full bg-secondary border-2 border-primary/20 flex items-center justify-center mb-4 text-2xl font-display font-bold text-primary">
                          {driver.name.charAt(0)}
                        </div>
                        <h3 className="font-display font-bold text-base text-foreground mb-1">
                          {driver.name}
                        </h3>
                        <StarRating rating={driver.rating} />
                        <div className="flex items-center gap-4 mt-3 mb-3">
                          <div className="text-center">
                            <div className="font-bold text-lg text-primary">
                              {driver.rating.toFixed(1)}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Rating
                            </div>
                          </div>
                          <div className="w-px h-8 bg-border" />
                          <div className="text-center">
                            <div className="font-bold text-lg text-foreground">
                              {Number(driver.tripsCompleted).toLocaleString()}
                            </div>
                            <div className="text-xs text-muted-foreground">
                              Trips
                            </div>
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {driver.bio}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 bg-card relative">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-border to-transparent" />
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-accent/5 rounded-full blur-[80px]" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={stagger}
            className="text-center mb-16"
          >
            <motion.div variants={fadeUp}>
              <Badge
                variant="outline"
                className="mb-4 border-primary/30 bg-primary/10 text-primary"
              >
                Testimonials
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="font-display font-black text-4xl md:text-5xl text-foreground"
            >
              What Riders <span className="text-gradient-gold">Say</span>
            </motion.h2>
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={stagger}
            className="grid grid-cols-1 md:grid-cols-3 gap-6"
          >
            {testimonials.map((t) => (
              <motion.div key={t.name} variants={fadeUp}>
                <Card className="border-border bg-background hover:border-primary/30 transition-all duration-300 h-full">
                  <CardContent className="p-6">
                    <StarRating rating={t.rating} />
                    <blockquote className="mt-4 text-sm text-muted-foreground leading-relaxed italic">
                      "{t.text}"
                    </blockquote>
                    <div className="mt-5 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary text-sm font-bold font-display">
                        {t.name.charAt(0)}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-foreground">
                          {t.name}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {t.role}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-background to-background pointer-events-none" />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="w-[600px] h-[600px] rounded-full bg-primary/8 blur-[120px]" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative">
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={stagger}
          >
            <motion.div variants={fadeUp} className="mb-4">
              <Badge
                variant="outline"
                className="border-primary/30 bg-primary/10 text-primary"
              >
                Ready to ride?
              </Badge>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="font-display font-black text-5xl md:text-6xl text-foreground mb-6"
            >
              Book Your Ride <span className="text-gradient-gold">Today</span>
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="text-muted-foreground text-lg mb-10 max-w-xl mx-auto"
            >
              Join thousands of satisfied customers who trust CabBook for safe,
              reliable, and affordable rides.
            </motion.p>
            <motion.div
              variants={fadeUp}
              className="flex flex-col sm:flex-row gap-4 justify-center"
            >
              <Button
                asChild
                size="lg"
                className="bg-gold-gradient text-background font-bold h-14 px-10 text-base shadow-gold hover:opacity-90 transition-opacity group"
              >
                <Link to="/book">
                  Book a Ride Now
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="h-14 px-10 text-base border-border hover:bg-secondary/80 glass"
              >
                <Link to="/my-bookings">Track My Booking</Link>
              </Button>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
