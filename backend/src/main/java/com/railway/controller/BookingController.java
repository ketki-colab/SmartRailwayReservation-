package com.railway.controller;

import com.railway.model.Booking;
import com.railway.model.Passenger;
import com.railway.model.User;
import com.railway.service.BookingService;
import com.railway.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@CrossOrigin(origins = "*")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private UserService userService;

    @PostMapping("/api/bookings")
    public ResponseEntity<?> bookTicket(@RequestBody Map<String, Object> request, Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(Map.of("message", "Authentication required to book tickets"));
        }

        String email = authentication.getName();
        User user = userService.getUserByEmail(email);

        Long trainId = ((Number) request.get("trainId")).longValue();
        String dateStr = (String) request.get("journeyDate");
        LocalDate journeyDate = dateStr != null ? LocalDate.parse(dateStr) : LocalDate.now().plusDays(1);

        @SuppressWarnings("unchecked")
        List<Map<String, Object>> passengerList = (List<Map<String, Object>>) request.get("passengers");

        Booking booking = bookingService.bookTicket(user.getId(), trainId, journeyDate, passengerList);

        return ResponseEntity.ok(Map.of(
                "message", "Ticket booked successfully",
                "pnr", booking.getPnr(),
                "status", booking.getStatus(),
                "queuePosition", booking.getQueuePosition() != null ? booking.getQueuePosition() : 0,
                "booking", booking
        ));
    }

    @GetMapping("/api/bookings/my-bookings")
    public ResponseEntity<?> getMyBookings(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(Map.of("message", "Unauthorized"));
        }

        String email = authentication.getName();
        User user = userService.getUserByEmail(email);

        List<Booking> bookings = bookingService.getUserBookings(user.getId());
        return ResponseEntity.ok(bookings);
    }

    @PutMapping("/api/bookings/{id}/cancel")
    public ResponseEntity<?> cancelBooking(@PathVariable Long id, Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(Map.of("message", "Unauthorized"));
        }

        String email = authentication.getName();
        User user = userService.getUserByEmail(email);
        boolean isAdmin = "ROLE_ADMIN".equals(user.getRole());

        Booking cancelled = bookingService.cancelBooking(id, user.getId(), isAdmin);
        return ResponseEntity.ok(Map.of(
                "message", "Booking cancelled and refund initiated successfully",
                "booking", cancelled
        ));
    }

    @GetMapping("/api/bookings/pnr/{pnr}")
    public ResponseEntity<?> getPnrStatus(@PathVariable String pnr) {
        Booking booking = bookingService.getBookingByPnr(pnr);
        return ResponseEntity.ok(booking);
    }

    @GetMapping("/api/bookings/predict-waitlist")
    public ResponseEntity<?> predictWaitlist(
            @RequestParam(required = false) Long trainId,
            @RequestParam(defaultValue = "1") int position) {
        Map<String, Object> prediction = bookingService.predictWaitlistConfirmation(trainId, position);
        return ResponseEntity.ok(prediction);
    }

    @GetMapping("/api/admin/summary")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<?> getAdminSummary() {
        Map<String, Object> summary = bookingService.getAdminSummary();
        return ResponseEntity.ok(summary);
    }

    @GetMapping("/api/admin/manifest/{trainId}")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    public ResponseEntity<?> getPassengerManifest(@PathVariable Long trainId) {
        List<Passenger> passengers = bookingService.getPassengerManifest(trainId);
        return ResponseEntity.ok(passengers);
    }
}
