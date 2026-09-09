package com.railway.service;

import com.railway.model.Train;
import com.railway.repository.TrainRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class TrainService {

    @Autowired
    private TrainRepository trainRepository;

    public List<Train> getAllTrains() {
        return trainRepository.findAll();
    }

    public Train getTrainById(Long id) {
        return trainRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Train not found with ID: " + id));
    }

    public List<Train> searchTrains(String source, String destination) {
        if ((source == null || source.trim().isEmpty()) && (destination == null || destination.trim().isEmpty())) {
            return trainRepository.findAll();
        }
        String src = source != null ? source.trim() : "";
        String dst = destination != null ? destination.trim() : "";
        return trainRepository.searchTrains(src, dst);
    }

    public List<String> getAllStations() {
        return trainRepository.getAllStations();
    }

    public Train addTrain(Train train) {
        if (train.getTrainNumber() == null || train.getTrainNumber().trim().isEmpty()) {
            throw new RuntimeException("Train number is required");
        }
        if (train.getTrainName() == null || train.getTrainName().trim().isEmpty()) {
            throw new RuntimeException("Train name is required");
        }
        if (train.getSourceStation() == null || train.getDestinationStation() == null) {
            throw new RuntimeException("Source and Destination stations are required");
        }
        if (train.getTotalSeats() <= 0) {
            throw new RuntimeException("Total seats must be greater than 0");
        }

        if (trainRepository.findByTrainNumber(train.getTrainNumber().trim()).isPresent()) {
            throw new RuntimeException("Train with number " + train.getTrainNumber() + " already exists");
        }

        train.setTrainNumber(train.getTrainNumber().trim());
        train.setTrainName(train.getTrainName().trim());
        train.setSourceStation(train.getSourceStation().trim());
        train.setDestinationStation(train.getDestinationStation().trim());
        train.setAvailableSeats(train.getTotalSeats());
        if (train.getRacCapacity() <= 0) train.setRacCapacity(5);
        if (train.getWaitlistCapacity() <= 0) train.setWaitlistCapacity(10);
        if (train.getFare() <= 0) train.setFare(500.0);

        return trainRepository.save(train);
    }

    public Train updateTrain(Long id, Train trainDetails) {
        Train existing = getTrainById(id);

        existing.setTrainName(trainDetails.getTrainName());
        existing.setSourceStation(trainDetails.getSourceStation());
        existing.setDestinationStation(trainDetails.getDestinationStation());
        existing.setDepartureTime(trainDetails.getDepartureTime());
        existing.setArrivalTime(trainDetails.getArrivalTime());
        existing.setFare(trainDetails.getFare());
        existing.setRacCapacity(trainDetails.getRacCapacity());
        existing.setWaitlistCapacity(trainDetails.getWaitlistCapacity());

        // Update total seats and adjust available seats proportionally if modified
        if (trainDetails.getTotalSeats() > 0 && trainDetails.getTotalSeats() != existing.getTotalSeats()) {
            int bookedSeats = existing.getTotalSeats() - existing.getAvailableSeats();
            existing.setTotalSeats(trainDetails.getTotalSeats());
            existing.setAvailableSeats(Math.max(0, trainDetails.getTotalSeats() - bookedSeats));
        }

        return trainRepository.save(existing);
    }

    public void deleteTrain(Long id) {
        Train train = getTrainById(id);
        trainRepository.delete(train);
    }
}
