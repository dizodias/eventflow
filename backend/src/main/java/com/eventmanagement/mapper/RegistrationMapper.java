package com.eventmanagement.mapper;

import com.eventmanagement.dto.RegistrationResponse;
import com.eventmanagement.entity.Registration;

public final class RegistrationMapper {

    private RegistrationMapper() {
    }

    public static RegistrationResponse toResponse(Registration registration) {
        RegistrationResponse response = new RegistrationResponse();
        response.setId(registration.getId());
        response.setEventId(registration.getEvent().getId());
        response.setEventName(registration.getEvent().getName());
        response.setParticipantId(registration.getParticipant().getId());
        response.setParticipantName(registration.getParticipant().getName());
        response.setRegisteredAt(registration.getRegisteredAt());
        return response;
    }
}
