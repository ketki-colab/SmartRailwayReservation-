package com.railway.service;

import com.railway.model.*;
import com.railway.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class BookingService {

    @Autowired
    private BookingRepository bookingRepository;

    @Autowired
    private TrainRepository trainRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PassengerRepository passengerRepository;

    @Autowired
    private PaymentRepository paymentRepository;

    @Autowired
    private WaitlistHistoryRepository waitlistHistoryRepository;

    @Transactional
    public Booking bookTicket(Long userId, Long trainId, LocalDate journeyDate, List<Map<String, Object>> passengerList) {
        if (userId == null) {
            throw new RuntimeException("User authentication required");
        }
        if (trainId == null) {
            throw new RuntimeException("Train ID is required");
        }
        if (passengerList == null || passengerList.isEmpty()) {
            throw new RuntimeException("At least one passenger is required");
        }
        if (journeyDate == null) {
            journeyDate = LocalDate.now().plusDays(1);
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));

        Train train = trainRepository.findById(trainId)
                .orElseThrow(() -> new RuntimeException("Train not found with ID: " + trainId));

        int passengerCount = passengerList.size();
        double totalFare = train.getFare() * passengerCount;

        String status;
        Integer queuePosition = null;

        // Check availability
        if (train.getAvailableSeats() >= passengerCount) {
            status = "CONFIRMED";
            train.setAvailableSeats(train.getAvailableSeats() - passengerCount);
            trainRepository.save(train);
        } else {
            long currentRacCount = bookingRepository.countByTrainIdAndStatus(train.getId(), "RAC");
            if (currentRacCount < train.getRacCapacity()) {
                status = "RAC";
                queuePosition = (int) currentRacCount + 1;
            } else {
                long currentWlCount = bookingRepository.countByTrainIdAndStatus(train.getId(), "WAITLIST");
                status = "WAITLIST";
                queuePosition = (int) currentWlCount + 1;
            }
        }

        String pnr = generateUniquePNR();

        Booking booking = new Booking(pnr, user, train, journeyDate, status, queuePosition, totalFare);

        // Add passengers
        for (int i = 0; i < passengerList.size(); i++) {
            Map<String, Object> pData = passengerList.get(i);
            String name = (String) pData.get("name");
            int age = pData.get("age") instanceof Number ? ((Number) pData.get("age")).intValue() : 25;
            String gender = pData.get("gender") != null ? (String) pData.get("gender") : "Male";

            String seatNumber;
            if ("CONFIRMED".equals(status)) {
                int seatIdx = train.getTotalSeats() - train.getAvailableSeats() - passengerCount + i + 1;
                seatNumber = "S1-" + seatIdx;
            } else if ("RAC".equals(status)) {
                seatNumber = "RAC-" + queuePosition;
            } else {
                seatNumber = "WL-" + queuePosition;
            }

            Passenger passenger = new Passenger(name, age, gender, seatNumber);
            booking.addPassenger(passenger);
        }

        Booking savedBooking = bookingRepository.save(booking);

        // Record payment
        Payment payment = new Payment(savedBooking, totalFare, "SUCCESS");
        paymentRepository.save(payment);
        savedBooking.setPayment(payment);

        return savedBooking;
    }

    @Transactional
    public Booking cancelBooking(Long bookingId, Long userId, boolean isAdmin) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found with ID: " + bookingId));

        if (!isAdmin && !booking.getUser().getId().equals(userId)) {
            throw new RuntimeException("You are not authorized to cancel this booking");
        }

        if ("CANCELLED".equalsIgnoreCase(booking.getStatus())) {
            throw new RuntimeException("Ticket is already cancelled");
        }

        String previousStatus = booking.getStatus();
        Integer previousQueuePos = booking.getQueuePosition();
        Train train = booking.getTrain();
        int passengerCount = booking.getPassengers() != null ? booking.getPassengers().size() : 1;

        // Update status and refund
        booking.setStatus("CANCELLED");
        booking.setQueuePosition(null);

        if (booking.getPayment() != null) {
            booking.getPayment().setPaymentStatus("REFUNDED");
            paymentRepository.save(booking.getPayment());
        }

        bookingRepository.save(booking);

        // Cascade Promotion Engine
        if ("CONFIRMED".equals(previousStatus)) {
            // Restore seat
            train.setAvailableSeats(train.getAvailableSeats() + passengerCount);
            trainRepository.save(train);

            // 1. Promote top RAC to CONFIRMED if any
            List<Booking> racList = bookingRepository.findByTrainIdAndStatusOrderByQueuePositionAsc(train.getId(), "RAC");
            if (!racList.isEmpty()) {
                Booking topRac = racList.get(0);
                topRac.setStatus("CONFIRMED");
                topRac.setQueuePosition(null);

                // Update passenger seat labels
                if (topRac.getPassengers() != null) {
                    for (int i = 0; i < topRac.getPassengers().size(); i++) {
                        topRac.getPassengers().get(i).setSeatNumber("S1-CNF");
                    }
                }
                train.setAvailableSeats(Math.max(0, train.getAvailableSeats() - (topRac.getPassengers() != null ? topRac.getPassengers().size() : 1)));
                trainRepository.save(train);
                bookingRepository.save(topRac);

                // Re-index remaining RAC bookings
                for (int i = 1; i < racList.size(); i++) {
                    Booking rac = racList.get(i);
                    rac.setQueuePosition(i);
                    if (rac.getPassengers() != null) {
                        for (Passenger p : rac.getPassengers()) {
                            p.setSeatNumber("RAC-" + i);
                        }
                    }
                    bookingRepository.save(rac);
                }

                // 2. Promote top WAITLIST to RAC if any
                List<Booking> wlList = bookingRepository.findByTrainIdAndStatusOrderByQueuePositionAsc(train.getId(), "WAITLIST");
                if (!wlList.isEmpty()) {
                    Booking topWl = wlList.get(0);
                    int oldWlPos = topWl.getQueuePosition() != null ? topWl.getQueuePosition() : 1;

                    // Record transition in WaitlistHistory
                    waitlistHistoryRepository.save(new WaitlistHistory(train.getId(), oldWlPos, true));

                    int newRacPos = racList.size(); // moved to the end of RAC
                    topWl.setStatus("RAC");
                    topWl.setQueuePosition(newRacPos);
                    if (topWl.getPassengers() != null) {
                        for (Passenger p : topWl.getPassengers()) {
                            p.setSeatNumber("RAC-" + newRacPos);
                        }
                    }
                    bookingRepository.save(topWl);

                    // Re-index remaining WAITLIST bookings
                    for (int j = 1; j < wlList.size(); j++) {
                        Booking wl = wlList.get(j);
                        wl.setQueuePosition(j);
                        if (wl.getPassengers() != null) {
                            for (Passenger p : wl.getPassengers()) {
                                p.setSeatNumber("WL-" + j);
                            }
                        }
                        bookingRepository.save(wl);
                    }
                }
            }
        } else if ("RAC".equals(previousStatus)) {
            // Re-index remaining RAC bookings
            List<Booking> racList = bookingRepository.findByTrainIdAndStatusOrderByQueuePositionAsc(train.getId(), "RAC");
            int newPos = 1;
            for (Booking rac : racList) {
                if (!rac.getId().equals(booking.getId())) {
                    rac.setQueuePosition(newPos);
                    if (rac.getPassengers() != null) {
                        for (Passenger p : rac.getPassengers()) {
                            p.setSeatNumber("RAC-" + newPos);
                        }
                    }
                    bookingRepository.save(rac);
                    newPos++;
                }
            }

            // Promote top WAITLIST to RAC
            List<Booking> wlList = bookingRepository.findByTrainIdAndStatusOrderByQueuePositionAsc(train.getId(), "WAITLIST");
            if (!wlList.isEmpty()) {
                Booking topWl = wlList.get(0);
                int oldWlPos = topWl.getQueuePosition() != null ? topWl.getQueuePosition() : 1;
                waitlistHistoryRepository.save(new WaitlistHistory(train.getId(), oldWlPos, true));

                int targetRacPos = newPos;
                topWl.setStatus("RAC");
                topWl.setQueuePosition(targetRacPos);
                if (topWl.getPassengers() != null) {
                    for (Passenger p : topWl.getPassengers()) {
                        p.setSeatNumber("RAC-" + targetRacPos);
                    }
                }
                bookingRepository.save(topWl);

                // Re-index remaining WAITLIST
                for (int j = 1; j < wlList.size(); j++) {
                    Booking wl = wlList.get(j);
                    wl.setQueuePosition(j);
                    if (wl.getPassengers() != null) {
                        for (Passenger p : wl.getPassengers()) {
                            p.setSeatNumber("WL-" + j);
                        }
                    }
                    bookingRepository.save(wl);
                }
            }
        } else if ("WAITLIST".equals(previousStatus)) {
            // Re-index remaining WAITLIST
            List<Booking> wlList = bookingRepository.findByTrainIdAndStatusOrderByQueuePositionAsc(train.getId(), "WAITLIST");
            int newPos = 1;
            for (Booking wl : wlList) {
                if (!wl.getId().equals(booking.getId())) {
                    wl.setQueuePosition(newPos);
                    if (wl.getPassengers() != null) {
                        for (Passenger p : wl.getPassengers()) {
                            p.setSeatNumber("WL-" + newPos);
                        }
                    }
                    bookingRepository.save(wl);
                    newPos++;
                }
            }
        }

        return booking;
    }

    public List<Booking> getUserBookings(Long userId) {
        return bookingRepository.findByUserIdOrderByBookingDateDesc(userId);
    }

    public Booking getBookingByPnr(String pnr) {
        if (pnr == null || pnr.trim().isEmpty()) {
            throw new RuntimeException("PNR is required");
        }
        return bookingRepository.findByPnr(pnr.trim().toUpperCase())
                .orElseThrow(() -> new RuntimeException("Invalid PNR Number: " + pnr));
    }

    public Map<String, Object> predictWaitlistConfirmation(Long trainId, int position) {
        if (position <= 0) {
            throw new RuntimeException("Waitlist position must be at least 1");
        }

        long totalRecords = trainId != null
                ? waitlistHistoryRepository.countByTrainAndPosition(trainId, position)
                : waitlistHistoryRepository.countByWaitlistPosition(position);

        long confirmedRecords = trainId != null
                ? waitlistHistoryRepository.countConfirmedByTrainAndPosition(trainId, position)
                : waitlistHistoryRepository.countConfirmedByWaitlistPosition(position);

        double probability;
        if (totalRecords >= 3) {
            probability = Math.round((confirmedRecords * 100.0 / totalRecords) * 10.0) / 10.0;
        } else {
            // Realistic empirical heuristic based on queue position
            double baseChance = Math.max(5.0, Math.min(95.0, 100.0 - (position * 9.5)));
            if (totalRecords > 0) {
                double historicalRate = (confirmedRecords * 100.0 / totalRecords);
                probability = Math.round(((baseChance * 0.4) + (historicalRate * 0.6)) * 10.0) / 10.0;
            } else {
                probability = Math.round(baseChance * 10.0) / 10.0;
            }
        }

        String chancesLevel;
        if (probability >= 70.0) {
            chancesLevel = "High Chances of Confirmation";
        } else if (probability >= 40.0) {
            chancesLevel = "Medium Chances of Confirmation";
        } else {
            chancesLevel = "Low Chances of Confirmation";
        }

        Map<String, Object> result = new HashMap<>();
        result.put("position", position);
        result.put("trainId", trainId);
        result.put("probability", probability);
        result.put("statusLevel", chancesLevel);
        result.put("historicalSamples", totalRecords);
        result.put("historicalConfirmed", confirmedRecords);
        result.put("recommendation", probability >= 60.0
                ? "Safe to book. High probability of getting confirmed before chart preparation."
                : "Consider alternate trains or dates for guaranteed confirmed seats.");

        return result;
    }

    public Map<String, Object> getAdminSummary() {
        Double totalRevenue = bookingRepository.calculateTotalRevenue();
        long totalBookings = bookingRepository.count();
        long totalTrains = trainRepository.count();

        List<Train> trains = trainRepository.findAll();
        List<Map<String, Object>> trainStats = new ArrayList<>();

        for (Train t : trains) {
            int bookedSeats = t.getTotalSeats() - t.getAvailableSeats();
            double occupancy = t.getTotalSeats() > 0 ? (bookedSeats * 100.0 / t.getTotalSeats()) : 0.0;
            long trainBookings = bookingRepository.countByTrainIdAndStatus(t.getId(), "CONFIRMED")
                    + bookingRepository.countByTrainIdAndStatus(t.getId(), "RAC")
                    + bookingRepository.countByTrainIdAndStatus(t.getId(), "WAITLIST");

            Map<String, Object> ts = new HashMap<>();
            ts.put("trainId", t.getId());
            ts.put("trainNumber", t.getTrainNumber());
            ts.put("trainName", t.getTrainName());
            ts.put("source", t.getSourceStation());
            ts.put("destination", t.getDestinationStation());
            ts.put("totalSeats", t.getTotalSeats());
            ts.put("availableSeats", t.getAvailableSeats());
            ts.put("occupancyRate", Math.round(occupancy * 10.0) / 10.0);
            ts.put("totalBookings", trainBookings);
            ts.put("estimatedRevenue", trainBookings * t.getFare());
            trainStats.add(ts);
        }

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalRevenue", totalRevenue != null ? totalRevenue : 0.0);
        summary.put("totalBookings", totalBookings);
        summary.put("totalTrains", totalTrains);
        summary.put("trainStats", trainStats);

        return summary;
    }

    public List<Passenger> getPassengerManifest(Long trainId) {
        return passengerRepository.findByBookingTrainId(trainId);
    }

    private String generateUniquePNR() {
        String pnr;
        do {
            int random7 = 1000000 + new Random().nextInt(9000000);
            pnr = "PNR" + random7;
        } while (bookingRepository.findByPnr(pnr).isPresent());
        return pnr;
    }
}
