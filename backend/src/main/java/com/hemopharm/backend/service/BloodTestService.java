package com.hemopharm.backend.service;

import com.hemopharm.backend.model.BloodTest;

import java.util.List;

public interface BloodTestService {

    List<BloodTest> getBloodTests();

    List<BloodTest> getBloodTests(Long userId);

    BloodTest getBloodTest(Long id);

    BloodTest getBloodTest(Long id, Long userId);
}
