package com.hemopharm.backend.service.impl;

import com.hemopharm.backend.exception.NotFoundException;
import com.hemopharm.backend.model.BloodTest;
import com.hemopharm.backend.repository.BloodTestRepository;
import com.hemopharm.backend.service.BloodTestService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BloodTestServiceImpl implements BloodTestService {

    private final BloodTestRepository bloodTestRepository;

    @Override
    public List<BloodTest> getBloodTests() {
        return bloodTestRepository.findAll();
    }

    @Override
    public List<BloodTest> getBloodTests(Long userId) {
        return bloodTestRepository.findByUserId(userId);
    }

    @Override
    public BloodTest getBloodTest(Long id) {
        return bloodTestRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Blood test " + id + " not found"));
    }

    @Override
    public BloodTest getBloodTest(Long id, Long userId) {
        BloodTest bloodTest = getBloodTest(id);
        if (!bloodTest.getUser().getId().equals(userId)) {
            // Same 404 as a missing test: don't reveal that someone else's test exists.
            throw new NotFoundException("Blood test " + id + " not found");
        }
        return bloodTest;
    }
}
