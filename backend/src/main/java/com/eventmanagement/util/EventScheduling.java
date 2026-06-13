package com.eventmanagement.util;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;

public final class EventScheduling {

    private EventScheduling() {
    }

    public static LocalDateTime resolveEventStart(LocalDate eventDate, LocalTime eventTime) {
        LocalTime startTime = eventTime != null ? eventTime : LocalTime.of(23, 59, 59);
        return LocalDateTime.of(eventDate, startTime);
    }

    public static boolean isEventEnded(LocalDate eventDate, LocalTime eventTime) {
        return resolveEventStart(eventDate, eventTime).isBefore(LocalDateTime.now());
    }
}
