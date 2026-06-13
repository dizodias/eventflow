package com.eventmanagement.service;

import com.eventmanagement.dto.EventRequest;
import com.eventmanagement.dto.EventResponse;
import com.eventmanagement.dto.ParticipantResponse;
import com.eventmanagement.entity.Event;
import com.eventmanagement.exception.BusinessRuleException;
import com.eventmanagement.exception.ResourceNotFoundException;
import com.eventmanagement.mapper.EventMapper;
import com.eventmanagement.mapper.ParticipantMapper;
import com.eventmanagement.repository.EventRepository;
import com.eventmanagement.repository.RegistrationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class EventService {

    private final EventRepository eventRepository;
    private final RegistrationRepository registrationRepository;

    public EventService(EventRepository eventRepository, RegistrationRepository registrationRepository) {
        this.eventRepository = eventRepository;
        this.registrationRepository = registrationRepository;
    }

    @Transactional(readOnly = true)
    public List<EventResponse> findAll() {
        return eventRepository.findAll().stream()
                .map(event -> EventMapper.toResponse(event, registrationRepository.countByEventId(event.getId())))
                .toList();
    }

    @Transactional(readOnly = true)
    public EventResponse findById(Long id) {
        Event event = getEventOrThrow(id);
        return EventMapper.toResponse(event, registrationRepository.countByEventId(id));
    }

    @Transactional
    public EventResponse create(EventRequest request) {
        Event event = EventMapper.toEntity(request);
        Event saved = eventRepository.save(event);
        return EventMapper.toResponse(saved, 0);
    }

    @Transactional
    public EventResponse update(Long id, EventRequest request) {
        Event event = getEventOrThrow(id);
        EventMapper.updateEntity(event, request);
        Event saved = eventRepository.save(event);
        return EventMapper.toResponse(saved, registrationRepository.countByEventId(id));
    }

    @Transactional
    public void delete(Long id) {
        Event event = getEventOrThrow(id);
        if (registrationRepository.existsByEventId(id)) {
            throw new BusinessRuleException("Cannot delete event with active registrations");
        }
        eventRepository.delete(event);
    }

    @Transactional(readOnly = true)
    public List<ParticipantResponse> findParticipantsByEventId(Long eventId) {
        getEventOrThrow(eventId);
        return registrationRepository.findParticipantsByEventId(eventId).stream()
                .map(ParticipantMapper::toResponse)
                .toList();
    }

    private Event getEventOrThrow(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + id));
    }
}
