package com.eventmanagement.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import com.eventmanagement.dto.RegistrationRequest;
import com.eventmanagement.dto.RegistrationResponse;
import com.eventmanagement.entity.Event;
import com.eventmanagement.entity.Participant;
import com.eventmanagement.entity.Registration;
import com.eventmanagement.exception.DuplicateRegistrationException;
import com.eventmanagement.exception.EventEndedException;
import com.eventmanagement.exception.NoVacancyException;
import com.eventmanagement.exception.ResourceNotFoundException;
import com.eventmanagement.repository.EventRepository;
import com.eventmanagement.repository.ParticipantRepository;
import com.eventmanagement.repository.RegistrationRepository;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

@ExtendWith(MockitoExtension.class)
class RegistrationServiceTest {

    @Mock
    private RegistrationRepository registrationRepository;

    @Mock
    private EventRepository eventRepository;

    @Mock
    private ParticipantRepository participantRepository;

    @InjectMocks
    private RegistrationService registrationService;

    private Event event;
    private Participant participant;
    private RegistrationRequest request;

    @BeforeEach
    void setUp() {
        event = new Event();
        event.setId(10L);
        event.setName("Brazil x Morocco");
        event.setEventDate(LocalDate.now().plusDays(7));
        event.setEventTime(LocalTime.of(19, 0));
        event.setCapacity(2);

        participant = new Participant();
        participant.setId(20L);
        participant.setName("Ana Souza");

        request = new RegistrationRequest();
        request.setEventId(10L);
        request.setParticipantId(20L);
    }

    private void eventAndParticipantExist() {
        when(eventRepository.findById(10L)).thenReturn(Optional.of(event));
        when(participantRepository.findById(20L)).thenReturn(Optional.of(participant));
    }

    @Test
    void registersParticipantWhenThereIsAVacancy() {
        eventAndParticipantExist();
        when(registrationRepository.existsByEventIdAndParticipantId(10L, 20L)).thenReturn(false);
        when(registrationRepository.countByEventId(10L)).thenReturn(1L);
        when(registrationRepository.save(any(Registration.class))).thenAnswer(inv -> inv.getArgument(0));

        RegistrationResponse response = registrationService.register(request);

        assertThat(response.getEventId()).isEqualTo(10L);
        assertThat(response.getParticipantId()).isEqualTo(20L);
        verify(registrationRepository).save(any(Registration.class));
    }

    @Test
    void rejectsUnknownEvent() {
        when(eventRepository.findById(10L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> registrationService.register(request))
                .isInstanceOf(ResourceNotFoundException.class);
        verify(registrationRepository, never()).save(any(Registration.class));
    }

    @Test
    void rejectsUnknownParticipant() {
        when(eventRepository.findById(10L)).thenReturn(Optional.of(event));
        when(participantRepository.findById(20L)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> registrationService.register(request))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void rejectsEventsThatAlreadyEnded() {
        event.setEventDate(LocalDate.now().minusDays(1));
        eventAndParticipantExist();

        assertThatThrownBy(() -> registrationService.register(request))
                .isInstanceOf(EventEndedException.class);
        verify(registrationRepository, never()).save(any(Registration.class));
    }

    @Test
    void rejectsDuplicateRegistration() {
        eventAndParticipantExist();
        when(registrationRepository.existsByEventIdAndParticipantId(10L, 20L)).thenReturn(true);

        assertThatThrownBy(() -> registrationService.register(request))
                .isInstanceOf(DuplicateRegistrationException.class);
        verify(registrationRepository, never()).save(any(Registration.class));
    }

    @Test
    void rejectsWhenEventIsFull() {
        eventAndParticipantExist();
        when(registrationRepository.existsByEventIdAndParticipantId(10L, 20L)).thenReturn(false);
        when(registrationRepository.countByEventId(10L)).thenReturn(2L);

        assertThatThrownBy(() -> registrationService.register(request))
                .isInstanceOf(NoVacancyException.class);
        verify(registrationRepository, never()).save(any(Registration.class));
    }
}
