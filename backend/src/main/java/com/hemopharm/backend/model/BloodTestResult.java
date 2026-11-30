package com.hemopharm.backend.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIncludeProperties;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Data;

import java.util.Locale;

@Data
@Entity
@Table(name = "blood_test_results")
public class BloodTestResult {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "blood_test_id", nullable = false)
    private BloodTest bloodTest;

    @JsonIncludeProperties({"id", "name", "minLimit", "maxLimit"})
    @ManyToOne
    @JoinColumn(name = "parameter_id", nullable = false)
    private BloodParameter parameter;

    @Column(name = "result_value", nullable = false)
    private Double value;

    /** Value as written in the report, before numeric parsing. */
    private String rawValue;

    /** Reference range as printed in the report, used when the catalog has no limits. */
    private String referenceText;

    private String unit;

    /** True when the value is outside the catalog limits (or a qualitative result reads positive). */
    public boolean isAbnormal() {
        if (parameter == null) {
            return false;
        }
        // Qualitative rows (e.g. "негативен") carry a 0.0 placeholder; judge them by their text.
        if (rawValue != null && rawValue.chars().noneMatch(Character::isDigit)) {
            String text = rawValue.toLowerCase(Locale.ROOT);
            return text.contains("позитивен") || text.contains("positive");
        }
        if (value == null) {
            return false;
        }
        boolean belowMin = parameter.getMinLimit() != null && value < parameter.getMinLimit();
        boolean aboveMax = parameter.getMaxLimit() != null && value > parameter.getMaxLimit();
        return belowMin || aboveMax;
    }
}