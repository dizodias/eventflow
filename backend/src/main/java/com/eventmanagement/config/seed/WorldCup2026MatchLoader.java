package com.eventmanagement.config.seed;

import com.eventmanagement.entity.Event;
import com.eventmanagement.repository.EventRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Component
public class WorldCup2026MatchLoader {

    private static final String MATCHES_RESOURCE = "seed/world-cup-2026-matches.json";
    private static final int EXPECTED_MATCH_COUNT = 104;

    private final EventRepository eventRepository;
    private final ObjectMapper objectMapper;

    public WorldCup2026MatchLoader(EventRepository eventRepository, ObjectMapper objectMapper) {
        this.eventRepository = eventRepository;
        this.objectMapper = objectMapper;
    }

    public List<Event> loadEvents() {
        List<MatchSeedRecord> matches = readMatches();
        if (matches.size() != EXPECTED_MATCH_COUNT) {
            throw new IllegalStateException("Expected " + EXPECTED_MATCH_COUNT + " matches, found " + matches.size());
        }

        List<Event> events = matches.stream()
                .map(this::toEvent)
                .toList();

        return eventRepository.saveAll(events);
    }

    private List<MatchSeedRecord> readMatches() {
        try {
            ClassPathResource resource = new ClassPathResource(MATCHES_RESOURCE);
            return objectMapper.readValue(resource.getInputStream(), new TypeReference<List<MatchSeedRecord>>() {});
        } catch (IOException ex) {
            throw new IllegalStateException("Failed to load World Cup 2026 match seed data", ex);
        }
    }

    private Event toEvent(MatchSeedRecord match) {
        Event event = new Event();
        event.setName(match.getName());
        event.setDescription(match.getDescription());
        event.setEventDate(LocalDate.parse(match.getEventDate()));
        if (match.getEventTime() != null) {
            event.setEventTime(LocalTime.parse(match.getEventTime()));
        }
        event.setLocation(match.getLocation());
        event.setCapacity(match.getCapacity());
        return event;
    }
}
