package com.hemopharm.backend.dto;

import com.hemopharm.backend.model.Analysis;
import com.hemopharm.backend.model.BloodParameter;
import com.hemopharm.backend.model.BloodTest;
import com.hemopharm.backend.model.BloodTestResult;
import com.hemopharm.backend.model.enums.BloodTestStatus;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

/** API shape for a blood test; hides the JPA relationships. */
public record BloodTestResponse(
        Long id,
        String fileName,
        String laboratoryName,
        LocalDateTime testDate,
        LocalDateTime uploadDate,
        BloodTestStatus status,
        SummaryStats summaryStats,
        List<Result> results,
        Analysis latestAnalysis) {

    private static final String NORMAL = "NORMAL";
    private static final String ABNORMAL = "ABNORMAL";

    public record SummaryStats(int totalParameters, int normalCount, int abnormalCount, int borderlineCount) {
    }

    public record Result(
            Long id,
            Long parameterId,
            String parameterName,
            String category,
            String parameterDescription,
            Double value,
            String rawValue,
            String unit,
            ReferenceRange referenceRange,
            String flag) {

        static Result from(BloodTestResult result) {
            BloodParameter parameter = result.getParameter();
            return new Result(
                    result.getId(),
                    parameter == null ? null : parameter.getId(),
                    parameter == null ? null : parameter.getName(),
                    parameter == null ? null : parameter.getCategory(),
                    parameter == null ? null : parameter.getDescription(),
                    result.getValue(),
                    result.getRawValue(),
                    result.getUnit(),
                    ReferenceRange.from(result),
                    BloodTestResponse.flag(result.getValue(), result.getRawValue(), parameter));
        }
    }


    public record ReferenceRange(Double min, Double max, String formatted) {

        static ReferenceRange from(BloodTestResult result) {
            if (result == null) {
                return null;
            }
            ReferenceRange fromParameter = from(result.getParameter());
            if (fromParameter == null) {
                return null;
            }
            if (fromParameter.formatted() != null) {
                return fromParameter;
            }
            String formatted = result.getReferenceText() != null
                    ? result.getReferenceText()
                    : result.getParameter().getReferenceText();
            return new ReferenceRange(fromParameter.min(), fromParameter.max(), formatted);
        }

        static ReferenceRange from(BloodParameter parameter) {
            if (parameter == null) {
                return null;
            }
            Double min = parameter.getMinLimit();
            Double max = parameter.getMaxLimit();
            // Prefer clean catalog limits; fall back to referenceText on the parameter.
            String formatted = formatted(min, max);
            if (formatted == null) {
                formatted = parameter.getReferenceText();
            }
            return new ReferenceRange(min, max, formatted);
        }

        private static String formatted(Double min, Double max) {
            if (min != null && max != null) {
                return format(min) + " - " + format(max);
            }
            if (min != null) {
                return "> " + format(min);
            }
            if (max != null) {
                return "< " + format(max);
            }
            return null;
        }

        /** 6.1 stays "6.1", 127.0 becomes "127". */
        private static String format(Double value) {
            return BigDecimal.valueOf(value).stripTrailingZeros().toPlainString();
        }
    }

    public static BloodTestResponse from(BloodTest test) {
        List<Result> results = test.getResults().stream().map(Result::from).toList();
        int normalCount = (int) results.stream().filter(result -> NORMAL.equals(result.flag())).count();

        return new BloodTestResponse(
                test.getId(),
                test.getFileName(),
                test.getLaboratoryName(),
                test.getTestDate(),
                test.getUploadDate(),
                test.getStatus(),
                new SummaryStats(results.size(), normalCount, results.size() - normalCount, 0),
                results,
                test.getAnalyses().stream()
                        .max(Comparator.comparing(Analysis::getAnalysisDate))
                        .orElse(null));
    }

    private static String flag(Double value, String rawValue, BloodParameter parameter) {
        if (parameter == null) {
            return NORMAL;
        }
        // Qualitative rows (e.g. "негативен") carry a 0.0 placeholder; judge them by their text.
        if (rawValue != null && rawValue.chars().noneMatch(Character::isDigit)) {
            String text = rawValue.toLowerCase(Locale.ROOT);
            return text.contains("позитивен") || text.contains("positive") ? ABNORMAL : NORMAL;
        }
        if (value == null) {
            return NORMAL;
        }
        boolean belowMin = parameter.getMinLimit() != null && value < parameter.getMinLimit();
        boolean aboveMax = parameter.getMaxLimit() != null && value > parameter.getMaxLimit();
        return belowMin || aboveMax ? ABNORMAL : NORMAL;
    }
}
