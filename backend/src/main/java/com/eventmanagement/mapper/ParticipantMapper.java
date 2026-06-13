package com.eventmanagement.mapper;

import com.eventmanagement.dto.ParticipantRequest;
import com.eventmanagement.dto.ParticipantResponse;
import com.eventmanagement.entity.Participant;

public final class ParticipantMapper {

    private ParticipantMapper() {
    }

    public static Participant toEntity(ParticipantRequest request) {
        Participant participant = new Participant();
        participant.setName(request.getName());
        participant.setEmail(request.getEmail());
        return participant;
    }

    public static void updateEntity(Participant participant, ParticipantRequest request) {
        participant.setName(request.getName());
        participant.setEmail(request.getEmail());
    }

    public static ParticipantResponse toResponse(Participant participant) {
        ParticipantResponse response = new ParticipantResponse();
        response.setId(participant.getId());
        response.setName(participant.getName());
        response.setEmail(participant.getEmail());
        return response;
    }
}
