package com.hemopharm.backend.conf;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.SecurityFilterChain;

/**
 * Every /api endpoint requires a valid Supabase access token (Bearer JWT).
 * Tokens are verified offline against Supabase's public JWKS, so Supabase stays the identity provider.
 */
@Configuration
@EnableWebSecurity
public class SecurityConfig {

    /**
     * CSRF is disabled on purpose: this is a stateless API authenticated only by a Bearer JWT,
     * never by cookies or a session, so a browser cannot be tricked into sending credentials
     * cross-site. See also the STATELESS session policy below.
     */
    @Bean
    @SuppressWarnings("java:S4502") // "CSRF protection disabled" is expected for a Bearer-token-only API.
    SecurityFilterChain apiFilterChain(HttpSecurity http) {
        return http
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/swagger-ui/**", "/swagger-ui.html", "/v3/api-docs/**", "/error").permitAll()
                        .anyRequest().authenticated())
                .oauth2ResourceServer(oauth2 -> oauth2.jwt(Customizer.withDefaults()))
                .build();
    }
}
