package com.eventmanagement.util;

import static org.assertj.core.api.Assertions.assertThat;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import org.junit.jupiter.api.Test;

class EventSchedulingTest {

    @Test
    void usesTheGivenStartTime() {
        LocalDateTime start = EventScheduling.resolveEventStart(LocalDate.of(2026, 6, 11), LocalTime.of(16, 0));
        assertThat(start).isEqualTo(LocalDateTime.of(2026, 6, 11, 16, 0));
    }

    @Test
    void eventsWithoutTimeLastUntilTheEndOfTheDay() {
        LocalDateTime start = EventScheduling.resolveEventStart(LocalDate.of(2026, 6, 11), null);
        assertThat(start).isEqualTo(LocalDateTime.of(2026, 6, 11, 23, 59, 59));
    }

    @Test
    void pastEventsAreEnded() {
        assertThat(EventScheduling.isEventEnded(LocalDate.now().minusDays(1), LocalTime.NOON)).isTrue();
    }

    @Test
    void futureEventsAreNotEnded() {
        assertThat(EventScheduling.isEventEnded(LocalDate.now().plusDays(1), LocalTime.NOON)).isFalse();
    }

    @Test
    void eventsTodayWithoutTimeAreStillOpen() {
        assertThat(EventScheduling.isEventEnded(LocalDate.now(), null)).isFalse();
    }
}
