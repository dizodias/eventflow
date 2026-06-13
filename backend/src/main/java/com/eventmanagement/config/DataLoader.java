package com.eventmanagement.config;

import com.eventmanagement.config.seed.ParticipantSeedGenerator;
import com.eventmanagement.config.seed.RegistrationSeedGenerator;
import com.eventmanagement.config.seed.WorldCup2026MatchLoader;
import com.eventmanagement.entity.Event;
import com.eventmanagement.entity.Participant;
import com.eventmanagement.entity.Registration;
import com.eventmanagement.entity.Role;
import com.eventmanagement.entity.User;
import com.eventmanagement.repository.ParticipantRepository;
import com.eventmanagement.repository.RegistrationRepository;
import com.eventmanagement.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.ArrayList;
import java.util.List;

@Configuration
@Profile("dev")
public class DataLoader {

    private static final Logger log = LoggerFactory.getLogger(DataLoader.class);

    @Bean
    CommandLineRunner seedData(UserRepository userRepository,
                               ParticipantRepository participantRepository,
                               RegistrationRepository registrationRepository,
                               PasswordEncoder passwordEncoder,
                               WorldCup2026MatchLoader worldCup2026MatchLoader,
                               ParticipantSeedGenerator participantSeedGenerator,
                               RegistrationSeedGenerator registrationSeedGenerator) {
        return args -> {
            if (userRepository.count() > 0) {
                return;
            }

            User admin = new User();
            admin.setLogin("admin");
            admin.setPassword(passwordEncoder.encode("admin123"));
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);

            Participant adminParticipant = new Participant();
            adminParticipant.setName("Carlos Eduardo");
            adminParticipant.setEmail("admin@email.com");
            adminParticipant.setUser(admin);
            participantRepository.save(adminParticipant);

            User demoUser = new User();
            demoUser.setLogin("user");
            demoUser.setPassword(passwordEncoder.encode("user123"));
            demoUser.setRole(Role.USER);
            userRepository.save(demoUser);

            Participant linkedParticipant = new Participant();
            linkedParticipant.setName("Thiago Alves");
            linkedParticipant.setEmail("thiago.alves@email.com");
            linkedParticipant.setUser(demoUser);
            participantRepository.save(linkedParticipant);

            List<Participant> seedParticipants = participantSeedGenerator.generateSeedParticipants();
            List<Event> events = worldCup2026MatchLoader.loadEvents();

            List<Participant> allParticipants = new ArrayList<>(seedParticipants);
            allParticipants.add(adminParticipant);
            allParticipants.add(linkedParticipant);

            int registrationCount = registrationSeedGenerator.generateRegistrations(events, allParticipants);

            Event brazilMatch = events.stream()
                    .filter(event -> event.getName().contains("Brazil vs Morocco"))
                    .findFirst()
                    .orElse(null);

            if (brazilMatch != null
                    && !registrationRepository.existsByEventIdAndParticipantId(brazilMatch.getId(), linkedParticipant.getId())) {
                Registration registration = new Registration();
                registration.setEvent(brazilMatch);
                registration.setParticipant(linkedParticipant);
                registrationRepository.save(registration);
                registrationCount++;
            }

            log.info("Seeded {} participants, {} events, {} registrations",
                    participantRepository.count(),
                    events.size(),
                    registrationCount);
        };
    }
}
