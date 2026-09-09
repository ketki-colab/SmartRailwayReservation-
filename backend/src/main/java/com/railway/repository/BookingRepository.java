package com.railway.repository;

import com.railway.model.Booking;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {

    Optional<Booking> findByPnr(String pnr);

    List<Booking> findByUserIdOrderByBookingDateDesc(Long userId);

    List<Booking> findByTrainId(Long trainId);

    List<Booking> findByTrainIdAndStatusOrderByQueuePositionAsc(Long trainId, String status);

    long countByTrainIdAndStatus(Long trainId, String status);

    long countByStatus(String status);

    @Query("SELECT COALESCE(SUM(p.amount), 0.0) FROM Payment p WHERE p.paymentStatus = 'SUCCESS'")
    Double calculateTotalRevenue();

    @Query("SELECT b.status, COUNT(b) FROM Booking b GROUP BY b.status")
    List<Object[]> getBookingCountByStatus();

    @Query("SELECT b.train.trainName, COUNT(b) FROM Booking b GROUP BY b.train.trainName ORDER BY COUNT(b) DESC")
    List<Object[]> getTrainBookingStats();
}
