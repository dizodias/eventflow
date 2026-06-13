package com.eventmanagement.service;

import com.eventmanagement.dto.EventResponse;
import com.eventmanagement.dto.ParticipantRequest;
import com.eventmanagement.dto.ParticipantResponse;
import com.eventmanagement.entity.Participant;
import com.eventmanagement.exception.BusinessRuleException;
import com.eventmanagement.exception.ResourceNotFoundException;
import com.eventmanagement.mapper.EventMapper;
import com.eventmanagement.mapper.ParticipantMapper;
import com.eventmanagement.repository.ParticipantRepository;
import com.eventmanagement.repository.RegistrationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ParticipantService {

    private final ParticipantRepository participantRepository;
    private final RegistrationRepository registrationRepository;

    public ParticipantService(ParticipantRepository participantRepository,
                              RegistrationRepository registrationRepository) {
        this.participantRepository = participantRepository;
        this.registrationRepository = registrationRepository;
    }

    @Transactional(readOnly = true)
    public List<ParticipantResponse> findAll() {
        return participantRepository.findAll().stream()
                .map(ParticipantMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ParticipantResponse findById(Long id) {
        return ParticipantMapper.toResponse(getParticipantOrThrow(id));
    }

    @Transactional
    public ParticipantResponse create(ParticipantRequest request) {
        if (participantRepository.existsByEmail(request.getEmail())) {
            throw new BusinessRuleException("Email already registered: " + request.getEmail());
        }
        Participant participant = ParticipantMapper.toEntity(request);
        return ParticipantMapper.toResponse(participantRepository.save(participant));
    }

    @Transactional
    public ParticipantResponse update(Long id, ParticipantRequest request) {
        Participant participant = getParticipantOrThrow(id);
        if (participantRepository.existsByEmailAndIdNot(request.getEmail(), id)) {
            throw new BusinessRuleException("Email already registered: " + request.getEmail());
        }
        ParticipantMapper.updateEntity(participant, request);
        return ParticipantMapper.toResponse(participantRepository.save(participant));
    }

    @Transactional
    public void delete(Long id) {
        Participant participant = getParticipantOrThrow(id);
        if (registrationRepository.existsByParticipantId(id)) {
            throw new BusinessRuleException("Cannot delete participant with active registrations");
        }
        participantRepository.delete(participant);
    }

    @Transactional(readOnly = true)
    public List<EventResponse> findEventsByParticipantId(Long participantId) {
        getParticipantOrThrow(participantId);
        return registrationRepository.findEventsByParticipantId(participantId).stream()
                .map(event -> EventMapper.toResponse(event, registrationRepository.countByEventId(event.getId())))
                .toList();
    }

    private Participant getParticipantOrThrow(Long id) {
        return participantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Participant not found with id: " + id));
    }
}
