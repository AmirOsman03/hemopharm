package com.hemopharm.backend.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import lombok.Data;

@Data
@Entity
@Table(name = "blood_parameters")
public class BloodParameter {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true)
    private String code;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(length = 2000)
    private String description;

    private String defaultUnit;

    private String category;

    /** Healthy range, from config/parameter-limits.json. */
    private Double minLimit;

    private Double maxLimit;

    /** Expected value for qualitative parameters, e.g. "негативен". */
    private String referenceText;
}