package com.hemopharm.backend.conf.init;

import com.hemopharm.backend.model.Analysis;
import com.hemopharm.backend.model.BloodParameter;
import com.hemopharm.backend.model.BloodTest;
import com.hemopharm.backend.model.BloodTestResult;
import com.hemopharm.backend.model.Recommendation;
import com.hemopharm.backend.model.User;
import com.hemopharm.backend.model.UserProfile;
import com.hemopharm.backend.model.enums.AnalysisStatus;
import com.hemopharm.backend.model.enums.BloodTestStatus;
import com.hemopharm.backend.model.enums.Gender;
import com.hemopharm.backend.model.enums.RecommendationPriority;
import com.hemopharm.backend.repository.BloodParameterRepository;
import com.hemopharm.backend.repository.BloodTestRepository;
import com.hemopharm.backend.repository.UserRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
public class MockDataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final BloodParameterRepository bloodParameterRepository;
    private final BloodTestRepository bloodTestRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Value("${app.lab.name:}")
    private String laboratoryName;

    private record ParameterLimit(Double minLimit, Double maxLimit, String category, String unit,
                                  String referenceText) {
    }

    private record SeedUser(String name, String email, String password, LocalDate dateOfBirth,
                            Gender gender, String phone, String address) {
    }

    /** Dev fixtures; seeded idempotently by email so existing databases get them too. */
    private static final String DEFAULT_PASSWORD = "password123";
    private static final String MMOL_PER_L = "mmol/L";
    private static final List<SeedUser> MOCK_USERS = List.of(
            new SeedUser("Amar Hodzic", "amar@example.com", DEFAULT_PASSWORD,
                    LocalDate.of(1990, 5, 14), Gender.MALE, "+387 61 123 456", "Sarajevo"),
            new SeedUser("Lejla Karic", "lejla@example.com", DEFAULT_PASSWORD,
                    LocalDate.of(1985, 11, 2), Gender.FEMALE, "+387 62 654 321", "Mostar"),
            new SeedUser("Emir Basic", "emir@example.com", DEFAULT_PASSWORD,
                    LocalDate.of(1992, 8, 21), Gender.MALE, "+387 61 555 010", "Tuzla"),
            new SeedUser("Sara Novak", "sara@example.com", DEFAULT_PASSWORD,
                    LocalDate.of(1998, 2, 9), Gender.FEMALE, "+387 62 555 011", "Banja Luka"),
            new SeedUser("Nikola Petrov", "nikola@example.com", DEFAULT_PASSWORD,
                    LocalDate.of(1979, 12, 30), Gender.MALE, "+387 63 555 012", "Zenica"));

    @Override
    public void run(String... args) {
        seedParameters();
        seedMockUsers();
        seedDemoBloodTests();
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

    private void seedMockUsers() {
        for (SeedUser seed : MOCK_USERS) {
            if (userRepository.findByEmailIgnoreCase(seed.email()).isEmpty()) {
                userRepository.save(user(seed));
            }
        }
    }

    private void seedDemoBloodTests() {
        if (bloodTestRepository.count() > 0) {
            return;
        }

        BloodParameter glucose = bloodParameterRepository.findByNameIgnoreCase("Глукоза").orElseThrow();
        BloodParameter triglycerides = bloodParameterRepository.findByNameIgnoreCase("Триглицериди").orElseThrow();
        BloodParameter cholesterol = bloodParameterRepository.findByNameIgnoreCase("Вкупен холестерол").orElseThrow();

        User amar = userRepository.findByEmailIgnoreCase("amar@example.com").orElseThrow();
        User lejla = userRepository.findByEmailIgnoreCase("lejla@example.com").orElseThrow();

        BloodTest amarTest = bloodTest(amar, "amar-blood-test-2026-11.pdf", 3);
        result(amarTest, glucose, 5.83, MMOL_PER_L);
        result(amarTest, triglycerides, 1.21, MMOL_PER_L);
        result(amarTest, cholesterol, 4.89, MMOL_PER_L);

        Analysis amarAnalysis = analysis(amarTest, 3,
                "Fasting glucose, triglycerides, and total cholesterol are within reference ranges.");
        recommendation(amarAnalysis, "Maintain balanced meals and limit added sugars as a general healthy habit.", "DIET", RecommendationPriority.MEDIUM);
        recommendation(amarAnalysis, "Recheck fasting glucose periodically as advised by your clinician.", "FOLLOW_UP", RecommendationPriority.LOW);

        BloodTest lejlaTest = bloodTest(lejla, "lejla-blood-test-2026-10.pdf", 30);
        result(lejlaTest, glucose, 4.9, MMOL_PER_L);
        result(lejlaTest, triglycerides, 1.5, MMOL_PER_L);
        result(lejlaTest, cholesterol, 5.6, MMOL_PER_L);

        Analysis lejlaAnalysis = analysis(lejlaTest, 30,
                "Glucose, triglycerides, and total cholesterol are within reference ranges.");
        recommendation(lejlaAnalysis, "Include iron-rich foods such as spinach and legumes as part of a balanced diet.", "DIET", RecommendationPriority.LOW);
        recommendation(lejlaAnalysis, "Aim for regular aerobic activity most days of the week.", "LIFESTYLE", RecommendationPriority.LOW);

        bloodTestRepository.saveAll(List.of(amarTest, lejlaTest));
    }

    private User user(SeedUser seed) {
        User user = new User();
        user.setName(seed.name());
        user.setEmail(seed.email());
        user.setPassword(seed.password());

        UserProfile profile = new UserProfile();
        profile.setUser(user);
        profile.setName(seed.name());
        profile.setEmail(seed.email());
        profile.setDateOfBirth(seed.dateOfBirth());
        profile.setGender(seed.gender());
        profile.setPhone(seed.phone());
        profile.setAddress(seed.address());
        user.setProfile(profile);
        return user;
    }

    private BloodTest bloodTest(User user, String fileName, int daysAgo) {
        BloodTest bloodTest = new BloodTest();
        bloodTest.setUser(user);
        bloodTest.setFileName(fileName);
        bloodTest.setLaboratoryName(laboratoryName);
        bloodTest.setTestDate(LocalDateTime.now(ZoneId.systemDefault()).minusDays(daysAgo).minusHours(1));
        bloodTest.setUploadDate(LocalDateTime.now(ZoneId.systemDefault()).minusDays(daysAgo));
        bloodTest.setStatus(BloodTestStatus.COMPLETED);
        return bloodTest;
    }

    private void result(BloodTest bloodTest, BloodParameter parameter, double value, String unit) {
        BloodTestResult result = new BloodTestResult();
        result.setBloodTest(bloodTest);
        result.setParameter(parameter);
        result.setValue(value);
        result.setRawValue(String.valueOf(value));
        result.setUnit(unit);
        bloodTest.getResults().add(result);
    }

    private Analysis analysis(BloodTest bloodTest, int daysAgo, String summary) {
        Analysis analysis = new Analysis();
        analysis.setBloodTest(bloodTest);
        analysis.setSummary(summary);
        analysis.setDisclaimer("This analysis is informational and does not replace medical advice.");
        analysis.setAnalysisDate(LocalDateTime.now(ZoneId.systemDefault()).minusDays(daysAgo).plusHours(1));
        analysis.setStatus(AnalysisStatus.COMPLETED);
        bloodTest.getAnalyses().add(analysis);
        return analysis;
    }

    private void recommendation(Analysis analysis, String explanation, String category,
                                RecommendationPriority priority) {
        Recommendation recommendation = new Recommendation();
        recommendation.setAnalysis(analysis);
        recommendation.setExplanation(explanation);
        recommendation.setCategory(category);
        recommendation.setPriority(priority);
        analysis.getRecommendations().add(recommendation);
    }
}
