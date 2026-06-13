package com.eventmanagement.service;

import com.eventmanagement.dto.EventResponse;
import com.eventmanagement.dto.PasswordUpdateRequest;
import com.eventmanagement.dto.ProfilePictureUpdateRequest;
import com.eventmanagement.dto.ProfileResponse;
import com.eventmanagement.dto.ProfileUpdateRequest;
import com.eventmanagement.dto.RegistrationRequest;
import com.eventmanagement.entity.Event;
import com.eventmanagement.entity.Participant;
import com.eventmanagement.entity.Registration;
import com.eventmanagement.entity.User;
import com.eventmanagement.exception.BadRequestException;
import com.eventmanagement.exception.BusinessRuleException;
import com.eventmanagement.exception.EventEndedException;
import com.eventmanagement.exception.ResourceNotFoundException;
import com.eventmanagement.mapper.EventMapper;
import com.eventmanagement.repository.EventRepository;
import com.eventmanagement.repository.ParticipantRepository;
import com.eventmanagement.repository.RegistrationRepository;
import com.eventmanagement.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.eventmanagement.util.EventScheduling;
import java.util.Collections;
import java.util.List;

@Service
public class MeService {

    private static final int MAX_PROFILE_PICTURE_LENGTH = 500_000;

    private final UserRepository userRepository;
    private final EventRepository eventRepository;
    private final ParticipantRepository participantRepository;
    private final RegistrationRepository registrationRepository;
    private final RegistrationService registrationService;
    private final PasswordEncoder passwordEncoder;

    public MeService(UserRepository userRepository,
                     EventRepository eventRepository,
                     ParticipantRepository participantRepository,
                     RegistrationRepository registrationRepository,
                     RegistrationService registrationService,
                     PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.eventRepository = eventRepository;
        this.participantRepository = participantRepository;
        this.registrationRepository = registrationRepository;
        this.registrationService = registrationService;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public List<EventResponse> findMyEvents(Long userId) {
        return participantRepository.findByUserId(userId)
                .map(participant -> registrationRepository.findEventsByParticipantId(participant.getId()).stream()
                        .map(event -> EventMapper.toResponse(event, registrationRepository.countByEventId(event.getId())))
                        .toList())
                .orElse(Collections.emptyList());
    }

    @Transactional
    public void cancelEventRegistration(Long userId, Long eventId) {
        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + eventId));

        if (EventScheduling.isEventEnded(event.getEventDate(), event.getEventTime())) {
            throw new EventEndedException("Event has already ended");
        }

        Participant participant = participantRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Participant not found for current user"));

        Registration registration = registrationRepository.findByEventIdAndParticipantId(eventId, participant.getId())
                .orElseThrow(() -> new ResourceNotFoundException("Registration not found for this event"));

        registrationRepository.delete(registration);
    }

    @Transactional
    public EventResponse registerForEvent(Long userId, Long eventId) {
        Participant participant = participantRepository.findByUserId(userId)
                .orElseThrow(() -> new BadRequestException("Complete your profile before registering for events"));

        RegistrationRequest request = new RegistrationRequest();
        request.setEventId(eventId);
        request.setParticipantId(participant.getId());
        registrationService.register(request);

        Event event = eventRepository.findById(eventId)
                .orElseThrow(() -> new ResourceNotFoundException("Event not found with id: " + eventId));

        return EventMapper.toResponse(event, registrationRepository.countByEventId(eventId));
    }

    @Transactional(readOnly = true)
    public ProfileResponse getProfile(Long userId) {
        User user = getUserOrThrow(userId);
        return buildProfileResponse(user);
    }

    @Transactional
    public ProfileResponse updateProfile(Long userId, ProfileUpdateRequest request) {
        User user = getUserOrThrow(userId);
        Participant participant = participantRepository.findByUserId(userId)
                .orElseGet(() -> {
                    Participant newParticipant = new Participant();
                    newParticipant.setUser(user);
                    return newParticipant;
                });

        if (participant.getId() != null) {
            if (participantRepository.existsByEmailAndIdNot(request.getEmail(), participant.getId())) {
                throw new BusinessRuleException("Email already registered: " + request.getEmail());
            }
        } else if (participantRepository.existsByEmail(request.getEmail())) {
            throw new BusinessRuleException("Email already registered: " + request.getEmail());
        }

        participant.setName(request.getName());
        participant.setEmail(request.getEmail());
        participantRepository.save(participant);

        return buildProfileResponse(user);
    }

    @Transactional
    public void updatePassword(Long userId, PasswordUpdateRequest request) {
        User user = getUserOrThrow(userId);

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    @Transactional
    public ProfileResponse updateProfilePicture(Long userId, ProfilePictureUpdateRequest request) {
        User user = getUserOrThrow(userId);
        String profilePicture = request.getProfilePicture();

        if (profilePicture != null && !profilePicture.isBlank()) {
            validateProfilePicture(profilePicture);
            user.setProfilePicture(profilePicture);
        } else {
            user.setProfilePicture(null);
        }

        userRepository.save(user);
        return buildProfileResponse(user);
    }

    private ProfileResponse buildProfileResponse(User user) {
        ProfileResponse response = new ProfileResponse();
        response.setLogin(user.getLogin());
        response.setRole(user.getRole().name());
        response.setProfilePicture(user.getProfilePicture());

        participantRepository.findByUserId(user.getId()).ifPresent(participant -> {
            response.setName(participant.getName());
            response.setEmail(participant.getEmail());
        });

        return response;
    }

    private User getUserOrThrow(Long userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));
    }

    private void validateProfilePicture(String profilePicture) {
        if (!profilePicture.startsWith("data:image/jpeg")
                && !profilePicture.startsWith("data:image/png")
                && !profilePicture.startsWith("data:image/webp")) {
            throw new BadRequestException("Invalid profile picture format");
        }

        if (profilePicture.length() > MAX_PROFILE_PICTURE_LENGTH) {
            throw new BadRequestException("Profile picture exceeds maximum size");
        }
    }
}
