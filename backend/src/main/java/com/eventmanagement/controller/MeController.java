package com.eventmanagement.controller;

import com.eventmanagement.dto.EventResponse;
import com.eventmanagement.dto.PasswordUpdateRequest;
import com.eventmanagement.dto.ProfilePictureUpdateRequest;
import com.eventmanagement.dto.ProfileResponse;
import com.eventmanagement.dto.ProfileUpdateRequest;
import com.eventmanagement.entity.User;
import com.eventmanagement.service.MeService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/me")
public class MeController {

    private final MeService meService;

    public MeController(MeService meService) {
        this.meService = meService;
    }

    @GetMapping("/eventos")
    public List<EventResponse> findMyEvents(@AuthenticationPrincipal User user) {
        return meService.findMyEvents(user.getId());
    }

    @DeleteMapping("/eventos/{eventId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void cancelEventRegistration(@AuthenticationPrincipal User user,
                                        @PathVariable Long eventId) {
        meService.cancelEventRegistration(user.getId(), eventId);
    }

    @PostMapping("/eventos/{eventId}")
    @ResponseStatus(HttpStatus.CREATED)
    public EventResponse registerForEvent(@AuthenticationPrincipal User user,
                                          @PathVariable Long eventId) {
        return meService.registerForEvent(user.getId(), eventId);
    }

    @GetMapping("/profile")
    public ProfileResponse getProfile(@AuthenticationPrincipal User user) {
        return meService.getProfile(user.getId());
    }

    @PutMapping("/profile")
    public ProfileResponse updateProfile(@AuthenticationPrincipal User user,
                                         @Valid @RequestBody ProfileUpdateRequest request) {
        return meService.updateProfile(user.getId(), request);
    }

    @PutMapping("/password")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void updatePassword(@AuthenticationPrincipal User user,
                               @Valid @RequestBody PasswordUpdateRequest request) {
        meService.updatePassword(user.getId(), request);
    }

    @PutMapping("/profile-picture")
    public ProfileResponse updateProfilePicture(@AuthenticationPrincipal User user,
                                                @RequestBody ProfilePictureUpdateRequest request) {
        return meService.updateProfilePicture(user.getId(), request);
    }
}
