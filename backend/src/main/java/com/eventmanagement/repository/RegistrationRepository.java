package com.eventmanagement.repository;

import com.eventmanagement.entity.Event;
import com.eventmanagement.entity.Participant;
import com.eventmanagement.entity.Registration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface RegistrationRepository extends JpaRepository<Registration, Long> {

    long countByEventId(Long eventId);

    boolean existsByEventIdAndParticipantId(Long eventId, Long participantId);

    java.util.Optional<Registration> findByEventIdAndParticipantId(Long eventId, Long participantId);

    List<Registration> findByEventId(Long eventId);

    List<Registration> findByParticipantId(Long participantId);

    @Query("SELECT r.event FROM Registration r WHERE r.participant.user.id = :userId")
    List<Event> findEventsByParticipantUserId(@Param("userId") Long userId);

    @Query("SELECT r.participant FROM Registration r WHERE r.event.id = :eventId")
    List<Participant> findParticipantsByEventId(@Param("eventId") Long eventId);

    @Query("SELECT r.event FROM Registration r WHERE r.participant.id = :participantId")
    List<Event> findEventsByParticipantId(@Param("participantId") Long participantId);

    boolean existsByEventId(Long eventId);

    boolean existsByParticipantId(Long participantId);
}
