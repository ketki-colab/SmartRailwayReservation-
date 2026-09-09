package com.railway.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "waitlist_history")
public class WaitlistHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "train_id", nullable = false)
    private Long trainId;

    @Column(name = "waitlist_position", nullable = false)
    private int waitlistPosition;

    @Column(name = "got_confirmed", nullable = false)
    private boolean gotConfirmed;

    @Column(name = "recorded_at")
    private LocalDateTime recordedAt = LocalDateTime.now();

    public WaitlistHistory() {
        this.recordedAt = LocalDateTime.now();
    }

    public WaitlistHistory(Long trainId, int waitlistPosition, boolean gotConfirmed) {
        this.trainId = trainId;
        this.waitlistPosition = waitlistPosition;
        this.gotConfirmed = gotConfirmed;
        this.recordedAt = LocalDateTime.now();
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getTrainId() {
        return trainId;
    }

    public void setTrainId(Long trainId) {
        this.trainId = trainId;
    }

    public int getWaitlistPosition() {
        return waitlistPosition;
    }

    public void setWaitlistPosition(int waitlistPosition) {
        this.waitlistPosition = waitlistPosition;
    }

    public boolean isGotConfirmed() {
        return gotConfirmed;
    }

    public void setGotConfirmed(boolean gotConfirmed) {
        this.gotConfirmed = gotConfirmed;
    }

    public LocalDateTime getRecordedAt() {
        return recordedAt;
    }

    public void setRecordedAt(LocalDateTime recordedAt) {
        this.recordedAt = recordedAt;
    }
}
