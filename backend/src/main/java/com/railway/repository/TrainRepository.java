package com.railway.repository;

import com.railway.model.Train;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TrainRepository extends JpaRepository<Train, Long> {

    Optional<Train> findByTrainNumber(String trainNumber);

    @Query("SELECT t FROM Train t WHERE LOWER(t.sourceStation) LIKE LOWER(CONCAT('%', :source, '%')) " +
           "AND LOWER(t.destinationStation) LIKE LOWER(CONCAT('%', :destination, '%'))")
    List<Train> searchTrains(@Param("source") String source, @Param("destination") String destination);

    @Query("SELECT DISTINCT t.sourceStation FROM Train t UNION SELECT DISTINCT t.destinationStation FROM Train t")
    List<String> getAllStations();
}
