package com.railway.repository;

import com.railway.model.WaitlistHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface WaitlistHistoryRepository extends JpaRepository<WaitlistHistory, Long> {

    List<WaitlistHistory> findByWaitlistPosition(int waitlistPosition);

    List<WaitlistHistory> findByTrainIdAndWaitlistPosition(Long trainId, int waitlistPosition);

    @Query("SELECT COUNT(h) FROM WaitlistHistory h WHERE h.waitlistPosition = :pos")
    long countByWaitlistPosition(@Param("pos") int pos);

    @Query("SELECT COUNT(h) FROM WaitlistHistory h WHERE h.waitlistPosition = :pos AND h.gotConfirmed = true")
    long countConfirmedByWaitlistPosition(@Param("pos") int pos);

    @Query("SELECT COUNT(h) FROM WaitlistHistory h WHERE h.trainId = :trainId AND h.waitlistPosition = :pos")
    long countByTrainAndPosition(@Param("trainId") Long trainId, @Param("pos") int pos);

    @Query("SELECT COUNT(h) FROM WaitlistHistory h WHERE h.trainId = :trainId AND h.waitlistPosition = :pos AND h.gotConfirmed = true")
    long countConfirmedByTrainAndPosition(@Param("trainId") Long trainId, @Param("pos") int pos);
}
