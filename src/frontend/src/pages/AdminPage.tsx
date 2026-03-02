import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Activity,
  AlertCircle,
  Car,
  CheckCircle,
  ChevronDown,
  Clock,
  Loader2,
  MoreHorizontal,
  RefreshCw,
  Shield,
  XCircle,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import {
  T,
  useGetAllBookings,
  useGetAllCabTypes,
  useIsCallerAdmin,
  useUpdateBookingStatus,
} from "../hooks/useQueries";
import type { Booking } from "../hooks/useQueries";

const statusConfig: Record<
  T,
  { label: string; badgeClass: string; icon: React.ReactNode }
> = {
  [T.pending]: {
    label: "Pending",
    badgeClass: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
    icon: <Clock className="w-3.5 h-3.5" />,
  },
  [T.confirmed]: {
    label: "Confirmed",
    badgeClass: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    icon: <CheckCircle className="w-3.5 h-3.5" />,
  },
  [T.inProgress]: {
    label: "In Progress",
    badgeClass: "bg-purple-500/15 text-purple-400 border-purple-500/30",
    icon: <Activity className="w-3.5 h-3.5" />,
  },
  [T.completed]: {
    label: "Completed",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    icon: <CheckCircle className="w-3.5 h-3.5" />,
  },
  [T.cancelled]: {
    label: "Cancelled",
    badgeClass: "bg-red-500/15 text-red-400 border-red-500/30",
    icon: <XCircle className="w-3.5 h-3.5" />,
  },
};

const statusOptions = [
  { value: T.pending, label: "Pending" },
  { value: T.confirmed, label: "Confirmed" },
  { value: T.inProgress, label: "In Progress" },
  { value: T.completed, label: "Completed" },
  { value: T.cancelled, label: "Cancelled" },
];

const filterTabs = [
  { value: "all", label: "All" },
  { value: T.pending, label: "Pending" },
  { value: T.confirmed, label: "Confirmed" },
  { value: T.inProgress, label: "In Progress" },
  { value: T.completed, label: "Completed" },
  { value: T.cancelled, label: "Cancelled" },
];

function StatusBadge({ status }: { status: T }) {
  const sc = statusConfig[status] ?? {
    label: status,
    badgeClass: "bg-secondary text-muted-foreground border-border",
    icon: null,
  };
  return (
    <Badge
      variant="outline"
      className={`text-xs inline-flex items-center gap-1 ${sc.badgeClass}`}
    >
      {sc.icon}
      {sc.label}
    </Badge>
  );
}

function StatCard({
  label,
  value,
  icon,
  colorClass,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  colorClass: string;
}) {
  return (
    <Card className="border-border bg-card">
      <CardContent className="p-4 flex items-center gap-3">
        <div
          className={`w-10 h-10 rounded-lg flex items-center justify-center ${colorClass}`}
        >
          {icon}
        </div>
        <div>
          <div className="font-display font-black text-2xl text-foreground">
            {value}
          </div>
          <div className="text-xs text-muted-foreground">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function BookingRow({
  booking,
  getCabName,
}: {
  booking: Booking;
  getCabName: (id: bigint) => string;
}) {
  const { mutateAsync: updateStatus, isPending } = useUpdateBookingStatus();

  const handleStatusChange = async (status: T) => {
    try {
      await updateStatus({ bookingId: booking.id, status });
      toast.success(
        `Status updated to ${statusConfig[status]?.label ?? status}`,
      );
    } catch {
      toast.error("Failed to update status");
    }
  };

  return (
    <TableRow className="border-border hover:bg-secondary/50 transition-colors">
      <TableCell className="font-mono text-xs text-muted-foreground">
        #{String(booking.id)}
      </TableCell>
      <TableCell className="font-medium text-foreground">
        {booking.customerName}
      </TableCell>
      <TableCell className="text-muted-foreground text-sm">
        {booking.customerPhone}
      </TableCell>
      <TableCell className="text-sm max-w-[120px]">
        <div className="truncate text-foreground">{booking.pickupLocation}</div>
      </TableCell>
      <TableCell className="text-sm max-w-[120px]">
        <div className="truncate text-foreground">{booking.dropLocation}</div>
      </TableCell>
      <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
        {new Date(booking.dateTime).toLocaleDateString()}
      </TableCell>
      <TableCell className="text-sm">{getCabName(booking.cabTypeId)}</TableCell>
      <TableCell className="font-semibold text-primary">
        ${booking.estimatedFare.toFixed(2)}
      </TableCell>
      <TableCell>
        <StatusBadge status={booking.status} />
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground"
              disabled={isPending}
            >
              {isPending ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <MoreHorizontal className="w-3.5 h-3.5" />
              )}
              <span className="sr-only">Update status</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            className="bg-popover border-border w-40"
          >
            {statusOptions.map((opt) => (
              <DropdownMenuItem
                key={opt.value}
                onClick={() => handleStatusChange(opt.value)}
                disabled={booking.status === opt.value}
                className="cursor-pointer text-sm"
              >
                <StatusBadge status={opt.value} />
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}

export function AdminPage() {
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const { data: isAdmin, isLoading: adminLoading } = useIsCallerAdmin();
  const {
    data: bookings,
    isLoading: bookingsLoading,
    refetch,
    isFetching,
  } = useGetAllBookings();
  const { data: cabTypes } = useGetAllCabTypes();

  const getCabName = (cabTypeId: bigint) => {
    if (!cabTypes) return `Cab #${cabTypeId}`;
    const cab = cabTypes.find((c) => c.id === cabTypeId);
    return cab?.name ?? `Cab #${cabTypeId}`;
  };

  const filteredBookings =
    activeFilter === "all"
      ? (bookings ?? [])
      : (bookings ?? []).filter((b) => b.status === activeFilter);

  const statusCounts = bookings
    ? {
        all: bookings.length,
        [T.pending]: bookings.filter((b) => b.status === T.pending).length,
        [T.confirmed]: bookings.filter((b) => b.status === T.confirmed).length,
        [T.inProgress]: bookings.filter((b) => b.status === T.inProgress)
          .length,
        [T.completed]: bookings.filter((b) => b.status === T.completed).length,
        [T.cancelled]: bookings.filter((b) => b.status === T.cancelled).length,
      }
    : null;

  if (adminLoading) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4">
        <div className="max-w-7xl mx-auto space-y-4">
          <Skeleton className="h-10 w-48" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-96 w-full rounded-xl" />
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen pt-24 pb-16 px-4 flex items-center justify-center">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md w-full text-center"
        >
          <Card className="border-red-500/20 bg-card">
            <CardContent className="p-10">
              <div className="w-20 h-20 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mx-auto mb-6">
                <Shield className="w-10 h-10 text-red-400" />
              </div>
              <h2 className="font-display font-black text-2xl text-foreground mb-3">
                Access Restricted
              </h2>
              <p className="text-muted-foreground text-sm mb-6">
                You don't have administrator privileges to access this page.
                Please log in with an admin account.
              </p>
              <Badge
                variant="outline"
                className="bg-red-500/10 text-red-400 border-red-500/20"
              >
                <AlertCircle className="w-3 h-3 mr-1" />
                Admin Only
              </Badge>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen pt-24 pb-16 px-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
          <div>
            <Badge
              variant="outline"
              className="mb-2 border-primary/30 bg-primary/10 text-primary"
            >
              Admin Dashboard
            </Badge>
            <h1 className="font-display font-black text-4xl text-foreground">
              Manage <span className="text-gradient-gold">Bookings</span>
            </h1>
          </div>
          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isFetching}
            className="border-border hover:bg-secondary gap-2"
          >
            <RefreshCw
              className={`w-4 h-4 ${isFetching ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-8">
          <StatCard
            label="Total"
            value={statusCounts?.all ?? 0}
            icon={<Car className="w-5 h-5 text-foreground" />}
            colorClass="bg-secondary"
          />
          <StatCard
            label="Pending"
            value={statusCounts?.[T.pending] ?? 0}
            icon={<Clock className="w-5 h-5 text-yellow-400" />}
            colorClass="bg-yellow-500/10"
          />
          <StatCard
            label="Confirmed"
            value={statusCounts?.[T.confirmed] ?? 0}
            icon={<CheckCircle className="w-5 h-5 text-blue-400" />}
            colorClass="bg-blue-500/10"
          />
          <StatCard
            label="In Progress"
            value={statusCounts?.[T.inProgress] ?? 0}
            icon={<Activity className="w-5 h-5 text-purple-400" />}
            colorClass="bg-purple-500/10"
          />
          <StatCard
            label="Completed"
            value={statusCounts?.[T.completed] ?? 0}
            icon={<CheckCircle className="w-5 h-5 text-emerald-400" />}
            colorClass="bg-emerald-500/10"
          />
          <StatCard
            label="Cancelled"
            value={statusCounts?.[T.cancelled] ?? 0}
            icon={<XCircle className="w-5 h-5 text-red-400" />}
            colorClass="bg-red-500/10"
          />
        </div>

        {/* Filter Tabs */}
        <div className="mb-4">
          <Tabs value={activeFilter} onValueChange={setActiveFilter}>
            <TabsList className="bg-secondary border border-border h-auto flex-wrap gap-1 p-1 w-auto inline-flex">
              {filterTabs.map((tab) => (
                <TabsTrigger
                  key={tab.value}
                  value={tab.value}
                  className="text-xs data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-3 py-1.5"
                >
                  {tab.label}
                  {statusCounts && (
                    <span className="ml-1.5 text-xs opacity-70">
                      (
                      {tab.value === "all"
                        ? statusCounts.all
                        : (statusCounts[tab.value as T] ?? 0)}
                      )
                    </span>
                  )}
                </TabsTrigger>
              ))}
            </TabsList>
          </Tabs>
        </div>

        {/* Table */}
        <Card className="border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            {bookingsLoading ? (
              <div className="p-6 space-y-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-lg" />
                ))}
              </div>
            ) : filteredBookings.length === 0 ? (
              <div className="py-16 text-center">
                <Car className="w-12 h-12 mx-auto mb-4 text-muted-foreground/30" />
                <p className="text-muted-foreground text-sm">
                  No bookings found for this filter
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow className="border-border hover:bg-transparent">
                    {[
                      "ID",
                      "Customer",
                      "Phone",
                      "Pickup",
                      "Drop-off",
                      "Date",
                      "Cab",
                      "Fare",
                      "Status",
                      "Actions",
                    ].map((h) => (
                      <TableHead
                        key={h}
                        className="text-xs uppercase tracking-wider text-muted-foreground font-semibold"
                      >
                        {h}
                      </TableHead>
                    ))}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBookings.map((booking) => (
                    <BookingRow
                      key={String(booking.id)}
                      booking={booking}
                      getCabName={getCabName}
                    />
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </Card>

        {filteredBookings.length > 0 && (
          <p className="text-xs text-muted-foreground mt-3 text-right">
            Showing {filteredBookings.length} booking
            {filteredBookings.length !== 1 ? "s" : ""}
          </p>
        )}
      </div>
    </div>
  );
}
