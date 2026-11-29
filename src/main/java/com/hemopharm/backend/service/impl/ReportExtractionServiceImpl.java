package com.hemopharm.backend.service.impl;

import com.hemopharm.backend.exception.BadRequestException;
import com.hemopharm.backend.exception.NotFoundException;
import com.hemopharm.backend.model.BloodParameter;
import com.hemopharm.backend.model.BloodTest;
import com.hemopharm.backend.model.BloodTestResult;
import com.hemopharm.backend.model.User;
import com.hemopharm.backend.model.enums.BloodTestStatus;
import com.hemopharm.backend.repository.BloodParameterRepository;
import com.hemopharm.backend.repository.BloodTestRepository;
import com.hemopharm.backend.repository.UserRepository;
import com.hemopharm.backend.service.OcrService;
import com.hemopharm.backend.service.ReportExtractionService;
import lombok.RequiredArgsConstructor;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class ReportExtractionServiceImpl implements ReportExtractionService {

    /** A row's value starts with a number or a qualitative word; this stops the name from eating the line. */
    private static final String VALUE_START =
            "(?:\\d|негативен|негативна|позитивен|позитивна|матен|negative|positive|trace)";

    /**
     * One report row: name, optional parenthesized unit, then value.
     * Covers both "Глукоза (nmol) 5.83 3.9-6.1" and "Леукоцити негативен негативен".
     */
    private static final Pattern PARAMETER_LINE = Pattern.compile(
            "^\\s*([A-Za-zА-Яа-яЁёІіЇїЄєҐґ][A-Za-zА-Яа-яЁёІіЇїЄєҐґ .:'%#\\-]*?)\\s*"
                    + "(?:\\(([^)]*)\\))?\\s*(" + VALUE_START + ".*)$");

    private static final Pattern NUMBER = Pattern.compile("\\d+(?:[.,]\\d+)?");
    private static final Pattern WORD = Pattern.compile("[A-Za-zА-Яа-яЁёІіЇїЄєҐґ]+");

    /** OCR mix-ups in the reference report; keys are lowercased names. */
    private static final Map<String, String> ALIASES = Map.ofEntries(
            Map.entry("wac", "WBC"),
            Map.entry("уусс", "WBC"),
            Map.entry("grane", "GRAN"),
            Map.entry("gran#", "GRAN"),
            Map.entry("gran%", "GRAN"),
            Map.entry("скаме", "GRAN"),
            Map.entry("lym#", "LYM"),
            Map.entry("lym%", "LYM"),
            Map.entry("гуме", "LYM"),
            Map.entry("mid#", "MID"),
            Map.entry("mid%", "MID"),
            Map.entry("мж", "MID"),
            Map.entry("cegumextaunja", "Седиментација"),
            Map.entry("креатини", "Креатинин"),
            Map.entry("кревтинин", "Креатинин"),
            Map.entry("твиглицериди", "Триглицериди"),
            Map.entry("увеа", "Уреа"),
            Map.entry("ров.cv", "RDW-CV"),
            Map.entry("ров.so", "RDW-SD"),
            Map.entry("row.cv", "RDW-CV"),
            Map.entry("row.so", "RDW-SD"),
            Map.entry("pow", "PDW"),
            Map.entry("kero", "Кетони"),
            Map.entry("увобилиноен", "Уробилиноген"),
            Map.entry("oa setae", "Глукоза (урина)"),
            Map.entry("седимент - conn", "Седимент - Цилиндри"),
            Map.entry("седимент - бубренни злети", "Седимент - Бубрежни клетки"));

    /** Report header: "11/4/2026 7:49:55 AM" (Cyrillic АМ/ПМ is normalized). */
    private static final Pattern TEST_DATE = Pattern.compile(
            "(\\d{1,2})/(\\d{1,2})/(\\d{4})\\s+(\\d{1,2}):(\\d{2}):(\\d{2})\\s*([AaPpАаПп][MmМм])");

    private final BloodTestRepository bloodTestRepository;
    private final BloodParameterRepository bloodParameterRepository;
    private final UserRepository userRepository;
    private final OcrService ocrService;

    @Value("${app.lab.name:}")
    private String laboratoryName;

    @Override
    @Transactional
    public List<BloodTestResult> extractResults(Long bloodTestId, byte[] content) {
        BloodTest bloodTest = bloodTestRepository.findById(bloodTestId)
                .orElseThrow(() -> new NotFoundException("Blood test " + bloodTestId + " not found"));

        String text = extractText(content);
        List<BloodTestResult> results = parseResults(bloodTest, text);
        if (results.isEmpty()) {
            throw new BadRequestException("No known blood parameters found in the uploaded document");
        }

        bloodTest.getResults().clear();
        bloodTest.getResults().addAll(results);
        bloodTest.setStatus(BloodTestStatus.COMPLETED);
        parseTestDate(text).ifPresent(bloodTest::setTestDate);
        bloodTestRepository.save(bloodTest);
        return results;
    }

    @Override
    @Transactional
    public BloodTest extractNewReport(byte[] content, String fileName, Long userId) {
        BloodTest bloodTest = new BloodTest();
        bloodTest.setUser(resolveUser(userId));
        bloodTest.setFileName(fileName == null || fileName.isBlank() ? "report" : fileName);
        bloodTest.setLaboratoryName(laboratoryName == null || laboratoryName.isBlank() ? null : laboratoryName);
        bloodTest.setUploadDate(LocalDateTime.now(ZoneId.systemDefault()));

        String text = extractText(content);
        List<BloodTestResult> results = parseResults(bloodTest, text);
        if (results.isEmpty()) {
            throw new BadRequestException("No known blood parameters found in the uploaded document");
        }

        bloodTest.setTestDate(parseTestDate(text).orElse(null));
        bloodTest.getResults().addAll(results);
        bloodTest.setStatus(BloodTestStatus.COMPLETED);
        return bloodTestRepository.save(bloodTest);
    }

    private Optional<LocalDateTime> parseTestDate(String text) {
        Matcher matcher = TEST_DATE.matcher(text);
        if (!matcher.find()) {
            return Optional.empty();
        }

        String meridiem = matcher.group(7).toUpperCase()
                .replace('А', 'A')
                .replace('М', 'M')
                .replace('П', 'P');
        int hour = Integer.parseInt(matcher.group(4));
        if ("AM".equals(meridiem) && hour == 12) {
            hour = 0;
        } else if ("PM".equals(meridiem) && hour < 12) {
            hour += 12;
        }

        return Optional.of(LocalDateTime.of(
                Integer.parseInt(matcher.group(3)),
                Integer.parseInt(matcher.group(2)),
                Integer.parseInt(matcher.group(1)),
                hour,
                Integer.parseInt(matcher.group(5)),
                Integer.parseInt(matcher.group(6))));
    }

    private User resolveUser(Long userId) {
        if (userId != null) {
            return userRepository.findById(userId)
                    .orElseThrow(() -> new NotFoundException("User " + userId + " not found"));
        }
        return userRepository.findFirstByOrderByIdAsc()
                .orElseThrow(() -> new BadRequestException("No users found; create a user before uploading a report"));
    }

    private String extractText(byte[] content) {
        String text;
        if (isPdf(content)) {
            text = extractPdfText(content);
        } else if (isJpeg(content) || isPng(content)) {
            text = ocrService.extractText(content);
        } else {
            throw new BadRequestException("Unsupported file; upload a PDF, JPEG or PNG");
        }

        if (text.isBlank()) {
            throw new BadRequestException("No text found in the uploaded file");
        }
        return text;
    }

    private String extractPdfText(byte[] content) {
        try (PDDocument document = Loader.loadPDF(content)) {
            PDFTextStripper stripper = new PDFTextStripper();
            stripper.setSortByPosition(true);
            return stripper.getText(document);
        } catch (IOException e) {
            throw new BadRequestException("Could not read PDF: file is corrupted or not a PDF");
        }
    }

    /** A PDF header may appear anywhere in the first 1024 bytes. */
    private boolean isPdf(byte[] bytes) {
        for (int i = 0; i <= Math.min(bytes.length - 5, 1024); i++) {
            if (bytes[i] == '%' && bytes[i + 1] == 'P' && bytes[i + 2] == 'D'
                    && bytes[i + 3] == 'F' && bytes[i + 4] == '-') {
                return true;
            }
        }
        return false;
    }

    private boolean isJpeg(byte[] bytes) {
        return bytes.length >= 3
                && (bytes[0] & 0xFF) == 0xFF && (bytes[1] & 0xFF) == 0xD8 && (bytes[2] & 0xFF) == 0xFF;
    }

    private boolean isPng(byte[] bytes) {
        return bytes.length >= 8
                && (bytes[0] & 0xFF) == 0x89 && bytes[1] == 'P' && bytes[2] == 'N' && bytes[3] == 'G';
    }

    private List<BloodTestResult> parseResults(BloodTest bloodTest, String text) {
        List<BloodTestResult> results = new ArrayList<>();
        Set<String> seenParameters = new HashSet<>();

        for (String line : text.split("\\R")) {
            if (TEST_DATE.matcher(line).find()) {
                continue; // report header, not a result row
            }
            Matcher matcher = PARAMETER_LINE.matcher(line);
            if (!matcher.matches()) {
                continue;
            }

            String name = matcher.group(1).trim();
            String rest = matcher.group(3).trim();
            Optional<BloodParameter> parameter =
                    bloodParameterRepository.findByNameIgnoreCase(canonicalName(name, rest));

            // OCR runs once per language pack, so the same row can be read twice; keep the first hit.
            if (parameter.isEmpty() || !seenParameters.add(parameter.get().getName().toLowerCase(Locale.ROOT))) {
                continue;
            }

            Matcher numeric = NUMBER.matcher(rest);
            boolean hasNumber = numeric.find();
            Matcher word = WORD.matcher(rest);
            String rawValue = hasNumber ? numeric.group() : (word.find() ? word.group() : null);
            if (rawValue == null) {
                continue;
            }

            int valueEnd = hasNumber ? numeric.end() : word.end();
            String reference = rest.substring(valueEnd).trim();

            BloodTestResult result = new BloodTestResult();
            result.setBloodTest(bloodTest);
            result.setParameter(parameter.get());
            result.setValue(hasNumber ? Double.parseDouble(rawValue.replace(',', '.')) : 0.0);
            result.setRawValue(rawValue);
            // OCR mangles parenthesized units (10*3/pL); the catalog is authoritative.
            result.setUnit(parameter.get().getDefaultUnit());
            result.setReferenceText(usableReference(reference) ? reference : null);
            results.add(result);
        }
        return results;
    }

    /** Maps OCR variants to catalog names; urine glucose is the qualitative "глукоза" row. */
    private String canonicalName(String name, String rest) {
        String cleaned = name.trim().replaceAll("[.\\-':%#]+$", "").trim();
        String key = cleaned.toLowerCase(Locale.ROOT);
        if (ALIASES.containsKey(key)) {
            return ALIASES.get(key);
        }
        if ("глукоза".equals(key) && !NUMBER.matcher(rest).find()) {
            return "Глукоза (урина)";
        }
        return cleaned;
    }

    /** Keeps real ranges ("3.9-6.1") and qualitative ones ("негативен"), drops OCR noise. */
    private boolean usableReference(String reference) {
        if (reference.isBlank()) {
            return false;
        }
        String text = reference.toLowerCase(Locale.ROOT);
        return reference.matches(".*\\d.*")
                || text.contains("негативен") || text.contains("позитивен")
                || text.contains("negative") || text.contains("positive");
    }
}
