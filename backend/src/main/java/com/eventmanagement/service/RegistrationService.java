package com.eventmanagement.service;

import com.eventmanagement.dto.RegistrationRequest;
import com.eventmanagement.dto.RegistrationResponse;
import com.eventmanagement.entity.Event;
import com.eventmanagement.entity.Participant;
import com.eventmanagement.entity.Registration;
import com.eventmanagement.exception.DuplicateRegistrationException;
import com.eventmanagement.exception.EventEndedException;
import com.eventmanagement.exception.NoVacancyException;
import com.eventmanagement.exception.ResourceNotFoundException;
import com.eventmanagement.mapper.RegistrationMapper;
import com.eventmanagement.repository.EventRepository;
import com.eventmanagement.repository.ParticipantRepository;
import com.eventmanagement.repository.RegistrationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.eventmanagement.util.EventScheduling;

@Service
public class RegistrationService {

    private final RegistrationRepository registrationRepository;
    private final EventRepository eventRepository;
    private final ParticipantRepository participantRepository;

    public RegistrationService(RegistrationRepository registrationRepository,
                               EventRepository eventRepository,
                               ParticipantRepository participantRepository) {
        this.registrationRepository = registrationRepository;
        this.eventRepository = eventRepository;
        this.participantRepository = participantRepository;
    }

    @Transactional
    public RegistrationResponse register(RegistrationRequest request) {
        Event event = eventRepository.findById(request.getEventId())
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + request.getEventId()));

        Participant participant = participantRepository.findById(request.getParticipantId())
                .orElseThrow(() -> new ResourceNotFoundException("Participant not found with id: " + request.getParticipantId()));

        if (EventScheduling.isEventEnded(event.getEventDate(), event.getEventTime())) {
            throw new EventEndedException("Event has already ended");
        }

        if (registrationRepository.existsByEventIdAndParticipantId(event.getId(), participant.getId())) {
            throw new DuplicateRegistrationException("Participant is already registered for this event");
        }

        long enrolledCount = registrationRepository.countByEventId(event.getId());
        if (enrolledCount >= event.getCapacity()) {
            throw new NoVacancyException("No available slots for this event");
        }

        Registration registration = new Registration();
        registration.setEvent(event);
        registration.setParticipant(participant);

        return RegistrationMapper.toResponse(registrationRepository.save(registration));
    }
}
