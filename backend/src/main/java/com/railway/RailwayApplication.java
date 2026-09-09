package com.railway;

import com.railway.model.Train;
import com.railway.model.User;
import com.railway.model.WaitlistHistory;
import com.railway.repository.TrainRepository;
import com.railway.repository.UserRepository;
import com.railway.repository.WaitlistHistoryRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@SpringBootApplication
public class RailwayApplication {

    public static void main(String[] args) {
        SpringApplication.run(RailwayApplication.class, args);
    }

    @Bean
    public CommandLineRunner seedInitialData(
            UserRepository userRepository,
            TrainRepository trainRepository,
            WaitlistHistoryRepository waitlistHistoryRepository,
            PasswordEncoder passwordEncoder) {
        return args -> {
            // 1. Seed Admin User
            if (!userRepository.existsByEmail("admin@railway.com")) {
                User admin = new User(
                        "Railway Admin",
                        "admin@railway.com",
                        passwordEncoder.encode("admin123"),
                        "9876543210",
                        "ROLE_ADMIN"
                );
                userRepository.save(admin);
                System.out.println(">>> Seeded Admin: admin@railway.com / admin123");
            }

            // 2. Seed Demo User
            if (!userRepository.existsByEmail("user@railway.com")) {
                User demoUser = new User(
                        "Demo Passenger",
                        "user@railway.com",
                        passwordEncoder.encode("user123"),
                        "9123456780",
                        "ROLE_USER"
                );
                userRepository.save(demoUser);
                System.out.println(">>> Seeded Demo User: user@railway.com / user123");
            }

            // 3. Seed Realistic Trains
            if (trainRepository.count() == 0) {
                List<Train> initialTrains = List.of(
                        new Train("12951", "Mumbai Rajdhani Express", "Mumbai Central", "New Delhi", "17:00", "08:35", 50, 1850.0),
                        new Train("12952", "New Delhi Rajdhani Express", "New Delhi", "Mumbai Central", "16:55", "08:30", 50, 1850.0),
                        new Train("22436", "Vande Bharat Express", "New Delhi", "Varanasi Jn", "06:00", "14:00", 60, 1750.0),
                        new Train("22435", "Vande Bharat Express", "Varanasi Jn", "New Delhi", "15:00", "23:00", 60, 1750.0),
                        new Train("12002", "Bhopal Shatabdi Express", "New Delhi", "Bhopal Jn", "06:00", "14:40", 45, 1280.0),
                        new Train("12626", "Kerala Express", "New Delhi", "Trivandrum Kochuveli", "20:10", "18:00", 72, 790.0),
                        new Train("12840", "Howrah Mail", "Chennai Central", "Howrah Jn", "19:00", "23:00", 64, 680.0),
                        new Train("12627", "Karnataka Express", "Bangalore City", "New Delhi", "19:20", "09:00", 70, 840.0)
                );
                trainRepository.saveAll(initialTrains);
                System.out.println(">>> Seeded " + initialTrains.size() + " Indian Railway trains.");
            }

            // 4. Seed Waitlist Historical Confirmation Data for Probability Engine
            if (waitlistHistoryRepository.count() == 0) {
                List<WaitlistHistory> historySamples = List.of(
                        // Position 1: 90% confirmation history
                        new WaitlistHistory(1L, 1, true),
                        new WaitlistHistory(1L, 1, true),
                        new WaitlistHistory(1L, 1, true),
                        new WaitlistHistory(1L, 1, true),
                        new WaitlistHistory(1L, 1, false),

                        // Position 2: 75% confirmation history
                        new WaitlistHistory(1L, 2, true),
                        new WaitlistHistory(1L, 2, true),
                        new WaitlistHistory(1L, 2, true),
                        new WaitlistHistory(1L, 2, false),

                        // Position 3: 60% confirmation history
                        new WaitlistHistory(1L, 3, true),
                        new WaitlistHistory(1L, 3, true),
                        new WaitlistHistory(1L, 3, false),
                        new WaitlistHistory(1L, 3, false),
                        new WaitlistHistory(1L, 3, true),

                        // Position 4: 40% confirmation history
                        new WaitlistHistory(1L, 4, true),
                        new WaitlistHistory(1L, 4, false),
                        new WaitlistHistory(1L, 4, false),
                        new WaitlistHistory(1L, 4, false),
                        new WaitlistHistory(1L, 4, true),

                        // Position 5: 25% confirmation history
                        new WaitlistHistory(1L, 5, true),
                        new WaitlistHistory(1L, 5, false),
                        new WaitlistHistory(1L, 5, false),
                        new WaitlistHistory(1L, 5, false)
                );
                waitlistHistoryRepository.saveAll(historySamples);
                System.out.println(">>> Seeded historical waitlist training samples.");
            }
        };
    }
}
