package com.hemopharm.backend.conf.init;

import com.hemopharm.backend.model.BloodParameter;
import com.hemopharm.backend.model.User;
import com.hemopharm.backend.repository.BloodParameterRepository;
import com.hemopharm.backend.repository.UserRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class MockDataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final BloodParameterRepository bloodParameterRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    private record ParameterLimit(Double minLimit, Double maxLimit, String category, String unit,
                                  String referenceText) {
    }

    /**
     * Only two dev accounts. Credentials are owned by Supabase Auth; these rows just link a
     * Supabase email to local data, so the password column is unused.
     */
    private record SeedUser(String name, String email, String password) {
    }

    private static final List<SeedUser> USERS = List.of(
            new SeedUser("Admin", "admin@hemopharm.local", "admin123"),
            new SeedUser("User", "user@hemopharm.local", "user123"));

    @Override
    public void run(String... args) {
        seedParameters();
        seedUsers();
    }

    /**
     * Single source of truth for every report parameter: config/parameter-limits.json.
     * Missing parameters are created; limits and units are refreshed on each startup.
     */
    private void seedParameters() {
        Map<String, ParameterLimit> limits;
        try (InputStream input = new ClassPathResource("config/parameter-limits.json").getInputStream()) {
            limits = objectMapper.readValue(input, new TypeReference<>() {
            });
        } catch (IOException e) {
            throw new IllegalStateException("Could not read config/parameter-limits.json", e);
        }

        limits.forEach((name, limit) -> {
            BloodParameter parameter = bloodParameterRepository.findByNameIgnoreCase(name).orElseGet(() -> {
                BloodParameter created = new BloodParameter();
                created.setName(name);
                created.setDescription(limit.category());
                return created;
            });
            parameter.setMinLimit(limit.minLimit());
            parameter.setMaxLimit(limit.maxLimit());
            parameter.setCategory(limit.category());
            parameter.setDefaultUnit(limit.unit());
            parameter.setReferenceText(limit.referenceText());
            bloodParameterRepository.save(parameter);
        });
    }

    private void seedUsers() {
        for (SeedUser seed : USERS) {
            if (userRepository.findByEmailIgnoreCase(seed.email()).isEmpty()) {
                userRepository.save(user(seed));
            }
        }
    }

    private User user(SeedUser seed) {
        User user = new User();
        user.setName(seed.name());
        user.setEmail(seed.email());
        user.setPassword(seed.password());
        return user;
    }
}
