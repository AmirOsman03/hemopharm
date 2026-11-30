package com.hemopharm.backend.controller;

import com.hemopharm.backend.dto.BloodTestResponse;
import com.hemopharm.backend.model.User;
import com.hemopharm.backend.security.CurrentUserService;
import com.hemopharm.backend.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final CurrentUserService currentUserService;

    @GetMapping("/me")
    public User me() {
        return currentUserService.require();
    }

    @GetMapping
    public List<User> getUsers() {
        return userService.getUsers();
    }

    @GetMapping("/{id}")
    public User getUser(@PathVariable Long id) {
        return userService.getUser(id);
    }

    @GetMapping("/{id}/blood-tests")
    public List<BloodTestResponse> getBloodTests(@PathVariable Long id) {
        return userService.getBloodTests(id).stream()
                .map(BloodTestResponse::from)
                .toList();
    }
}
