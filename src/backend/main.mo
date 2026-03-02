import List "mo:core/List";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Float "mo:core/Float";
import Principal "mo:core/Principal";
import Order "mo:core/Order";
import Int "mo:core/Int";
import Map "mo:core/Map";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Nat "mo:core/Nat";
import MixinAuthorization "authorization/MixinAuthorization";
import AccessControl "authorization/access-control";

actor {
  module BookingStatus {
    public type T = {
      #pending;
      #confirmed;
      #inProgress;
      #completed;
      #cancelled;
    };
  };

  public type CabType = {
    id : Nat;
    name : Text;
    basePrice : Float;
    pricePerKm : Float;
  };

  public type Driver = {
    name : Text;
    rating : Float;
    tripsCompleted : Nat;
    bio : Text;
  };

  public type Booking = {
    id : Nat;
    customerName : Text;
    customerPhone : Text;
    pickupLocation : Text;
    dropLocation : Text;
    dateTime : Text;
    cabTypeId : Nat;
    estimatedFare : Float;
    status : BookingStatus.T;
    createdAt : Time.Time;
    createdBy : Principal;
  };

  public type UserProfile = {
    name : Text;
    phone : Text;
  };

  module Booking {
    public func compareByStatus(booking1 : Booking, booking2 : Booking) : Order.Order {
      switch (Int.compare(bookingStatusToInt(booking1.status), bookingStatusToInt(booking2.status))) {
        case (#equal) { Int.compare(booking1.id, booking2.id) };
        case (order) { order };
      };
    };

    public func bookingStatusToInt(status : BookingStatus.T) : Int {
      switch (status) {
        case (#pending) { 0 };
        case (#confirmed) { 1 };
        case (#inProgress) { 2 };
        case (#completed) { 3 };
        case (#cancelled) { 4 };
      };
    };
  };

  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  var nextCabTypeId = 1;
  var nextBookingId = 1;

  let cabTypes = List.empty<CabType>();
  let drivers = List.empty<Driver>();
  let bookings = Map.empty<Nat, Booking>();
  let userProfiles = Map.empty<Principal, UserProfile>();

  public shared ({ caller }) func initialize(adminToken : Text, userProvidedToken : Text) : async () {
    AccessControl.initialize(
      accessControlState,
      caller,
      adminToken,
      userProvidedToken,
    );
    seedCabTypes();
    seedDrivers();
  };

  func seedCabTypes() {
    cabTypes.add(
      {
        id = getNextCabTypeId();
        name = "Economy";
        basePrice = 500.0;
        pricePerKm = 80.0;
      },
    );
    cabTypes.add(
      {
        id = getNextCabTypeId();
        name = "Comfort";
        basePrice = 800.0;
        pricePerKm = 120.0;
      },
    );
    cabTypes.add(
      {
        id = getNextCabTypeId();
        name = "Premium";
        basePrice = 1200.0;
        pricePerKm = 180.0;
      },
    );
    cabTypes.add(
      {
        id = getNextCabTypeId();
        name = "SUV";
        basePrice = 1500.0;
        pricePerKm = 220.0;
      },
    );
  };

  func seedDrivers() {
    drivers.add(
      {
        name = "Vinod Singh";
        rating = 4.8;
        tripsCompleted = 320;
        bio = "Economy & Comfort specialist, known for prompt service!";
      },
    );
    drivers.add(
      {
        name = "Priya Sharma";
        rating = 4.9;
        tripsCompleted = 270;
        bio = "Comfort & Premium rides, offers great amenities.";
      },
    );
    drivers.add(
      {
        name = "Deepak Mehra";
        rating = 4.7;
        tripsCompleted = 200;
        bio = "Handles all cab types, drives safely on long trips.";
      },
    );
    drivers.add(
      {
        name = "Anjali Rao";
        rating = 4.95;
        tripsCompleted = 400;
        bio = "SUV and premium rides, known for excellent customer service.";
      },
    );
  };

  func getNextCabTypeId() : Nat {
    let id = nextCabTypeId;
    nextCabTypeId += 1;
    id;
  };

  func getNextBookingId() : Nat {
    let id = nextBookingId;
    nextBookingId += 1;
    id;
  };

  // User Profile Management
  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Public queries - no authentication required
  public query func getAllCabTypes() : async [CabType] {
    cabTypes.toArray();
  };

  public query func getAllDrivers() : async [Driver] {
    drivers.toArray();
  };

  public query func estimateFare(cabTypeId : Nat, distance : Float) : async ?Float {
    switch (cabTypes.find(func(cabType) { cabType.id == cabTypeId })) {
      case (null) { null };
      case (?cabType) {
        let fare = cabType.basePrice + (cabType.pricePerKm * distance);
        ?fare;
      };
    };
  };

  public query func getBookingsByPhone(phone : Text) : async [Booking] {
    bookings.values().toArray().filter(
      func(booking) {
        booking.customerPhone == phone;
      }
    );
  };

  // User operations - require user role
  public shared ({ caller }) func createBooking(
    customerName : Text,
    customerPhone : Text,
    pickupLocation : Text,
    dropLocation : Text,
    dateTime : Text,
    cabTypeId : Nat,
    estimatedFare : Float,
  ) : async Nat {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create bookings");
    };

    let bookingId = getNextBookingId();
    let newBooking : Booking = {
      id = bookingId;
      customerName;
      customerPhone;
      pickupLocation;
      dropLocation;
      dateTime;
      cabTypeId;
      estimatedFare;
      status = #pending;
      createdAt = Time.now();
      createdBy = caller;
    };
    bookings.add(bookingId, newBooking);
    bookingId;
  };

  public query ({ caller }) func getBooking(bookingId : Nat) : async Booking {
    switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Booking not found") };
      case (?booking) {
        // Allow access if user is the booking creator or an admin
        if (caller != booking.createdBy and not AccessControl.isAdmin(accessControlState, caller)) {
          Runtime.trap("Unauthorized: Can only view your own bookings");
        };
        booking;
      };
    };
  };

  // Admin operations - require admin role
  public query ({ caller }) func getBookingsByStatus(status : BookingStatus.T) : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view bookings by status");
    };
    bookings.values().toArray().filter(
      func(booking) {
        booking.status == status;
      }
    );
  };

  public shared ({ caller }) func updateBookingStatus(bookingId : Nat, status : BookingStatus.T) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update booking status");
    };

    switch (bookings.get(bookingId)) {
      case (null) { Runtime.trap("Booking not found") };
      case (?booking) {
        let updatedBooking : Booking = {
          id = booking.id;
          customerName = booking.customerName;
          customerPhone = booking.customerPhone;
          pickupLocation = booking.pickupLocation;
          dropLocation = booking.dropLocation;
          dateTime = booking.dateTime;
          cabTypeId = booking.cabTypeId;
          estimatedFare = booking.estimatedFare;
          status;
          createdAt = booking.createdAt;
          createdBy = booking.createdBy;
        };
        bookings.add(bookingId, updatedBooking);
      };
    };
  };

  public query ({ caller }) func getAllBookings() : async [Booking] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can view all bookings");
    };
    bookings.values().toArray().sort(Booking.compareByStatus);
  };
};
