package com.eventmanagement.dto;

import jakarta.validation.constraints.NotNull;

public class RegistrationRequest {

    @NotNull
    private Long eventId;

    @NotNull
    private Long participantId;

    public Long getEventId() {
        return eventId;
    }

    public void setEventId(Long eventId) {
        this.eventId = eventId;
    }

    public Long getParticipantId() {
        return participantId;
    }

    public void setParticipantId(Long participantId) {
        this.participantId = participantId;
    }
}
