package com.eventmanagement.config.seed;

import com.eventmanagement.entity.Event;
import com.eventmanagement.entity.Participant;
import com.eventmanagement.entity.Registration;
import com.eventmanagement.repository.RegistrationRepository;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Random;

@Component
public class RegistrationSeedGenerator {

    private static final int MIN_REGISTRATIONS_PER_EVENT = 15;
    private static final int MAX_REGISTRATIONS_PER_EVENT = 120;
    private static final int BATCH_SIZE = 500;

    private final RegistrationRepository registrationRepository;
    private final Random random = new Random(2026);

    public RegistrationSeedGenerator(RegistrationRepository registrationRepository) {
        this.registrationRepository = registrationRepository;
    }

    public int generateRegistrations(List<Event> events, List<Participant> participants) {
        List<Registration> pendingRegistrations = new ArrayList<>();
        int totalRegistrations = 0;

        for (Event event : events) {
            int upperBound = Math.min(MAX_REGISTRATIONS_PER_EVENT, event.getCapacity());
            upperBound = Math.min(upperBound, participants.size());
            int lowerBound = Math.min(MIN_REGISTRATIONS_PER_EVENT, upperBound);

            if (upperBound == 0) {
                continue;
            }

            int registrationCount = lowerBound == upperBound
                    ? upperBound
                    : random.nextInt(upperBound - lowerBound + 1) + lowerBound;

            List<Participant> shuffledParticipants = new ArrayList<>(participants);
            Collections.shuffle(shuffledParticipants, random);

            for (int index = 0; index < registrationCount; index++) {
                Registration registration = new Registration();
                registration.setEvent(event);
                registration.setParticipant(shuffledParticipants.get(index));
                pendingRegistrations.add(registration);
            }
        }

        for (int start = 0; start < pendingRegistrations.size(); start += BATCH_SIZE) {
            int end = Math.min(start + BATCH_SIZE, pendingRegistrations.size());
            registrationRepository.saveAll(pendingRegistrations.subList(start, end));
            totalRegistrations += end - start;
        }

        return totalRegistrations;
    }
}
