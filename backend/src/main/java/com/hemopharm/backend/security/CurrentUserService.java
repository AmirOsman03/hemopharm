package com.hemopharm.backend.security;

import com.hemopharm.backend.model.User;
import com.hemopharm.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationServiceException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationToken;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Map;
import java.util.UUID;

/**
 * Maps the Supabase JWT to a row in the local `users` table.
 * The first request from a new Supabase account creates the local row (password stays unused; Supabase owns credentials).
 */
@Service
@RequiredArgsConstructor
public class CurrentUserService {

    private final UserRepository userRepository;

    @Transactional
    public User require() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (!(authentication instanceof JwtAuthenticationToken token)) {
            throw new AuthenticationServiceException("No Supabase access token");
        }

        String email = token.getToken().getClaimAsString("email");
        if (email == null || email.isBlank()) {
            throw new AuthenticationServiceException("Token has no email claim");
        }

        return userRepository.findByEmailIgnoreCase(email)
                .orElseGet(() -> userRepository.save(newUser(email, displayName(token.getToken().getClaims(), email))));
    }

    private User newUser(String email, String name) {
        User user = new User();
        user.setEmail(email);
        user.setName(name);
        user.setPassword(UUID.randomUUID().toString());
        return user;
    }

    private String displayName(Map<String, Object> claims, String email) {
        if (claims.get("user_metadata") instanceof Map<?, ?> metadata) {
            Object name = metadata.get("full_name") != null ? metadata.get("full_name") : metadata.get("name");
            if (name != null && !name.toString().isBlank()) {
                return name.toString();
            }
        }
        int at = email.indexOf('@');
        return at > 0 ? email.substring(0, at) : email;
    }
}
