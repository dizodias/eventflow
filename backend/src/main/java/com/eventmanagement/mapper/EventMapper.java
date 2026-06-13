package com.eventmanagement.mapper;

import com.eventmanagement.dto.EventRequest;
import com.eventmanagement.dto.EventResponse;
import com.eventmanagement.dto.ParticipantRequest;
import com.eventmanagement.dto.ParticipantResponse;
import com.eventmanagement.dto.RegistrationResponse;
import com.eventmanagement.entity.Event;
import com.eventmanagement.entity.Participant;
import com.eventmanagement.entity.Registration;

public final class EventMapper {

    private EventMapper() {
    }

    public static Event toEntity(EventRequest request) {
        Event event = new Event();
        event.setName(request.getName());
        event.setDescription(request.getDescription());
        event.setEventDate(request.getEventDate());
        event.setEventTime(request.getEventTime());
        event.setLocation(request.getLocation());
        event.setCapacity(request.getCapacity());
        return event;
    }

    public static void updateEntity(Event event, EventRequest request) {
        event.setName(request.getName());
        event.setDescription(request.getDescription());
        event.setEventDate(request.getEventDate());
        event.setEventTime(request.getEventTime());
        event.setLocation(request.getLocation());
        event.setCapacity(request.getCapacity());
    }

    public static EventResponse toResponse(Event event, long enrolledCount) {
        EventResponse response = new EventResponse();
        response.setId(event.getId());
        response.setName(event.getName());
        response.setDescription(event.getDescription());
        response.setEventDate(event.getEventDate());
        response.setEventTime(event.getEventTime());
        response.setLocation(event.getLocation());
        response.setCapacity(event.getCapacity());
        response.setEnrolledCount(enrolledCount);
        response.setAvailableSlots(Math.max(0, event.getCapacity() - enrolledCount));
        return response;
    }
}
