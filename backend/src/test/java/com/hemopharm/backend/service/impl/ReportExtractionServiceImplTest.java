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
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.pdmodel.PDPage;
import org.apache.pdfbox.pdmodel.PDPageContentStream;
import org.apache.pdfbox.pdmodel.font.PDType1Font;
import org.apache.pdfbox.pdmodel.font.Standard14Fonts;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ReportExtractionServiceImplTest {

    @Mock
    private BloodTestRepository bloodTestRepository;

    @Mock
    private BloodParameterRepository bloodParameterRepository;

    @Mock
    private UserRepository userRepository;

    @Mock
    private OcrService ocrService;

    @InjectMocks
    private ReportExtractionServiceImpl reportExtractionService;

    @Test
    void extractResultsParsesKnownParameters() {
        BloodTest bloodTest = new BloodTest();
        bloodTest.setId(1L);

        BloodParameter hemoglobin = parameter("Hemoglobin", "g/dL");
        BloodParameter glucose = parameter("Fasting Glucose", "mg/dL");
        glucose.setMinLimit(70.0);
        glucose.setMaxLimit(100.0);

        when(bloodTestRepository.findById(1L)).thenReturn(Optional.of(bloodTest));
        when(bloodParameterRepository.findByNameIgnoreCase("Hemoglobin")).thenReturn(Optional.of(hemoglobin));
        when(bloodParameterRepository.findByNameIgnoreCase("Fasting Glucose")).thenReturn(Optional.of(glucose));

        byte[] pdf = pdfWith(
                "Blood Test Report",
                "Hemoglobin 14.2 g/dL",
                "Fasting Glucose: 105 mg/dL",
                "Potassium 4.1 mmol/L");

        List<BloodTestResult> results = reportExtractionService.extractResults(1L, pdf);

        assertEquals(2, results.size());
        assertEquals("Hemoglobin", results.get(0).getParameter().getName());
        assertEquals(14.2, results.get(0).getValue(), 0.001);
        assertEquals("g/dL", results.get(0).getUnit());
        assertEquals("Fasting Glucose", results.get(1).getParameter().getName());
        assertEquals(105.0, results.get(1).getValue(), 0.001);
        assertEquals(bloodTest, results.get(0).getBloodTest());
        assertEquals(BloodTestStatus.COMPLETED, bloodTest.getStatus());
        assertEquals(2, bloodTest.getTotalCount());
        assertEquals(1, bloodTest.getAbnormalCount());
        verify(bloodTestRepository).save(bloodTest);
    }

    @Test
    void extractResultsUsesDefaultUnitWhenPdfHasNone() {
        BloodTest bloodTest = new BloodTest();
        bloodTest.setId(1L);
        BloodParameter hemoglobin = parameter("Hemoglobin", "g/dL");

        when(bloodTestRepository.findById(1L)).thenReturn(Optional.of(bloodTest));
        when(bloodParameterRepository.findByNameIgnoreCase("Hemoglobin")).thenReturn(Optional.of(hemoglobin));

        List<BloodTestResult> results = reportExtractionService.extractResults(1L, pdfWith("Hemoglobin 14.2"));

        assertEquals(1, results.size());
        assertEquals("g/dL", results.get(0).getUnit());
    }

    @Test
    void extractResultsParsesReferenceReportFormat() {
        BloodTest bloodTest = new BloodTest();
        bloodTest.setId(1L);

        when(bloodTestRepository.findById(1L)).thenReturn(Optional.of(bloodTest));
        when(bloodParameterRepository.findByNameIgnoreCase("Glukoza"))
                .thenReturn(Optional.of(parameter("Glukoza", "mmol/L")));
        when(bloodParameterRepository.findByNameIgnoreCase("Trigliceridi"))
                .thenReturn(Optional.of(parameter("Trigliceridi", "mmol/L")));
        when(bloodParameterRepository.findByNameIgnoreCase("ALT"))
                .thenReturn(Optional.of(parameter("ALT", "U/L")));
        when(bloodParameterRepository.findByNameIgnoreCase("pH"))
                .thenReturn(Optional.of(parameter("pH", null)));

        byte[] pdf = pdfWith(
                "Biohemijska analiza",
                "Glukoza (mmol/L) 5.83 3.9-6.1",
                "Trigliceridi (mmol/L) 1.21 0.46-1.60",
                "ALT (U/L) 15 9-43",
                "pH 5.5 4.8-7.2",
                "Ketoni Negativan Negativan");

        List<BloodTestResult> results = reportExtractionService.extractResults(1L, pdf);

        assertEquals(4, results.size());
        assertEquals("Glukoza", results.get(0).getParameter().getName());
        assertEquals(5.83, results.get(0).getValue(), 0.001);
        assertEquals("5.83", results.get(0).getRawValue());
        assertEquals("mmol/L", results.get(0).getUnit());
        assertEquals("Trigliceridi", results.get(1).getParameter().getName());
        assertEquals(1.21, results.get(1).getValue(), 0.001);
        assertEquals("ALT", results.get(2).getParameter().getName());
        assertEquals(15.0, results.get(2).getValue(), 0.001);
        assertEquals("pH", results.get(3).getParameter().getName());
        assertEquals(5.5, results.get(3).getValue(), 0.001);
    }

    @Test
    void extractResultsParsesOcrTextFromJpeg() {
        BloodTest bloodTest = new BloodTest();
        bloodTest.setId(1L);
        BloodParameter hemoglobin = parameter("Hemoglobin", "g/dL");

        when(bloodTestRepository.findById(1L)).thenReturn(Optional.of(bloodTest));
        when(bloodParameterRepository.findByNameIgnoreCase("Hemoglobin")).thenReturn(Optional.of(hemoglobin));
        when(ocrService.extractText(any()))
                .thenReturn("Hemoglobin (g/dL) 14.2 13.5-17.5");

        List<BloodTestResult> results = reportExtractionService.extractResults(1L, jpegBytes());

        assertEquals(1, results.size());
        assertEquals("Hemoglobin", results.get(0).getParameter().getName());
        assertEquals(14.2, results.get(0).getValue(), 0.001);
        assertEquals("g/dL", results.get(0).getUnit());
        verify(ocrService).extractText(any());
    }

    @Test
    void extractResultsFallsBackToDefaultUnitWhenOcrManglesIt() {
        BloodTest bloodTest = new BloodTest();
        bloodTest.setId(1L);
        BloodParameter hemoglobin = parameter("Hemoglobin", "g/dL");

        when(bloodTestRepository.findById(1L)).thenReturn(Optional.of(bloodTest));
        when(bloodParameterRepository.findByNameIgnoreCase("Hemoglobin")).thenReturn(Optional.of(hemoglobin));
        when(ocrService.extractText(any())).thenReturn("Hemoglobin (тто!.) 14.2 13.5-17.5");

        List<BloodTestResult> results = reportExtractionService.extractResults(1L, jpegBytes());

        assertEquals("g/dL", results.get(0).getUnit());
    }

    @Test
    void extractResultsThrowsWhenOcrFindsNoText() {
        BloodTest bloodTest = new BloodTest();
        bloodTest.setId(1L);

        when(bloodTestRepository.findById(1L)).thenReturn(Optional.of(bloodTest));
        when(ocrService.extractText(any())).thenReturn("   \n");

        byte[] jpeg = jpegBytes();
        assertThrows(BadRequestException.class,
                () -> reportExtractionService.extractResults(1L, jpeg));
    }

    @Test
    void extractResultsThrowsWhenFileIsUnsupported() {
        BloodTest bloodTest = new BloodTest();
        bloodTest.setId(1L);
        when(bloodTestRepository.findById(1L)).thenReturn(Optional.of(bloodTest));

        byte[] unsupported = "not a pdf".getBytes();
        assertThrows(BadRequestException.class,
                () -> reportExtractionService.extractResults(1L, unsupported));
    }

    @Test
    void extractResultsThrowsWhenNoParametersMatch() {
        BloodTest bloodTest = new BloodTest();
        bloodTest.setId(1L);
        when(bloodTestRepository.findById(1L)).thenReturn(Optional.of(bloodTest));

        byte[] pdf = pdfWith("Unknown Marker 1.0 mmol/L");
        assertThrows(BadRequestException.class,
                () -> reportExtractionService.extractResults(1L, pdf));
    }

    @Test
    void extractResultsThrowsWhenPdfHasNoText() {
        BloodTest bloodTest = new BloodTest();
        bloodTest.setId(1L);
        when(bloodTestRepository.findById(1L)).thenReturn(Optional.of(bloodTest));

        byte[] pdf = pdfWith();
        assertThrows(BadRequestException.class,
                () -> reportExtractionService.extractResults(1L, pdf));
    }

    @Test
    void extractResultsThrowsWhenBloodTestMissing() {
        when(bloodTestRepository.findById(9L)).thenReturn(Optional.empty());

        assertThrows(NotFoundException.class,
                () -> reportExtractionService.extractResults(9L, new byte[0]));
    }

    @Test
    void extractNewReportCreatesCompletedTestWithGeneratedId() {
        User user = new User();
        user.setId(1L);
        BloodParameter hemoglobin = parameter("Hemoglobin", "g/dL");

        when(userRepository.findFirstByOrderByIdAsc()).thenReturn(Optional.of(user));
        when(bloodParameterRepository.findByNameIgnoreCase("Hemoglobin")).thenReturn(Optional.of(hemoglobin));
        when(bloodTestRepository.save(any(BloodTest.class))).thenAnswer(call -> {
            BloodTest saved = call.getArgument(0);
            saved.setId(7L);
            return saved;
        });

        BloodTest created = reportExtractionService.extractNewReport(
                pdfWith("Hemoglobin 14.2 g/dL"), "report.pdf", null);

        assertEquals(7L, created.getId());
        assertEquals(user, created.getUser());
        assertEquals("report.pdf", created.getFileName());
        assertEquals(BloodTestStatus.COMPLETED, created.getStatus());
        assertEquals(1, created.getResults().size());
        assertEquals(14.2, created.getResults().get(0).getValue(), 0.001);
        assertEquals(created, created.getResults().get(0).getBloodTest());
        assertEquals(1, created.getTotalCount());
        assertEquals(0, created.getAbnormalCount());
        verify(bloodTestRepository).save(created);
    }

    @Test
    void extractNewReportUsesGivenUserAndDefaultFileName() {
        User user = new User();
        user.setId(3L);

        when(userRepository.findById(3L)).thenReturn(Optional.of(user));
        when(bloodParameterRepository.findByNameIgnoreCase("Hemoglobin"))
                .thenReturn(Optional.of(parameter("Hemoglobin", "g/dL")));
        when(bloodTestRepository.save(any(BloodTest.class))).thenAnswer(call -> call.getArgument(0));

        BloodTest created = reportExtractionService.extractNewReport(
                pdfWith("Hemoglobin 14.2 g/dL"), " ", 3L);

        assertEquals(user, created.getUser());
        assertEquals("report", created.getFileName());
    }

    @Test
    void extractNewReportSkipsTheHeaderDateLine() {
        User user = new User();
        user.setId(1L);

        when(userRepository.findFirstByOrderByIdAsc()).thenReturn(Optional.of(user));
        when(bloodParameterRepository.findByNameIgnoreCase("Hemoglobin"))
                .thenReturn(Optional.of(parameter("Hemoglobin", "g/dL")));
        when(bloodTestRepository.save(any(BloodTest.class))).thenAnswer(call -> call.getArgument(0));

        BloodTest created = reportExtractionService.extractNewReport(
                pdfWith("Date: 11/4/2026 7:49:55 AM", "Hemoglobin 14.2 g/dL"), "report.pdf", null);

        assertEquals(1, created.getResults().size());
        assertEquals("Hemoglobin", created.getResults().get(0).getParameter().getName());
    }

    @Test
    void extractNewReportThrowsWhenNoUsersExist() {
        when(userRepository.findFirstByOrderByIdAsc()).thenReturn(Optional.empty());

        byte[] pdf = pdfWith("Hemoglobin 14.2 g/dL");
        assertThrows(BadRequestException.class, () -> reportExtractionService.extractNewReport(
                pdf, "report.pdf", null));
    }

    @Test
    void extractNewReportThrowsWhenGivenUserIsMissing() {
        when(userRepository.findById(9L)).thenReturn(Optional.empty());

        byte[] pdf = pdfWith("Hemoglobin 14.2 g/dL");
        assertThrows(NotFoundException.class, () -> reportExtractionService.extractNewReport(
                pdf, "report.pdf", 9L));
    }

    @Test
    void extractNewReportThrowsWhenNoParametersMatch() {
        User user = new User();
        user.setId(1L);
        when(userRepository.findFirstByOrderByIdAsc()).thenReturn(Optional.of(user));

        byte[] pdf = pdfWith("Unknown Marker 1.0 mmol/L");
        assertThrows(BadRequestException.class, () -> reportExtractionService.extractNewReport(
                pdf, "report.pdf", null));
        verify(bloodTestRepository, never()).save(any(BloodTest.class));
    }

    @Test
    void extractResultsKeepsOnlyFirstResultPerParameter() {
        BloodTest bloodTest = new BloodTest();
        bloodTest.setId(1L);
        BloodParameter hemoglobin = parameter("Hemoglobin", "g/dL");

        when(bloodTestRepository.findById(1L)).thenReturn(Optional.of(bloodTest));
        when(bloodParameterRepository.findByNameIgnoreCase("Hemoglobin")).thenReturn(Optional.of(hemoglobin));

        List<BloodTestResult> results = reportExtractionService.extractResults(1L,
                pdfWith("Hemoglobin 14.2 g/dL", "Hemoglobin 14.2 g/dL"));

        assertEquals(1, results.size());
    }

    @Test
    void extractResultsCapturesQualitativeAndHematologySections() {
        BloodTest bloodTest = new BloodTest();
        bloodTest.setId(1L);
        Map<String, BloodParameter> catalog = Map.of(
                "леукоцити", parameter("Леукоцити", null),
                "wbc", parameter("WBC", "10^9/L"));

        when(bloodTestRepository.findById(1L)).thenReturn(Optional.of(bloodTest));
        when(bloodParameterRepository.findByNameIgnoreCase(anyString())).thenAnswer(call -> Optional.ofNullable(
                catalog.get(((String) call.getArgument(0)).toLowerCase(Locale.ROOT))));

        when(ocrService.extractText(any())).thenReturn("""
                Уринарен статус"
                Леукоцити негативен негативен
                Хематолошки статус"
                WBC (10*3/pL) 7.8 3.7-10
                """);

        List<BloodTestResult> results = reportExtractionService.extractResults(1L, jpegBytes());

        assertEquals(2, results.size());
        assertEquals("Леукоцити", results.get(0).getParameter().getName());
        assertEquals("негативен", results.get(0).getRawValue());
        assertEquals(0.0, results.get(0).getValue(), 0.001);
        assertEquals("WBC", results.get(1).getParameter().getName());
        assertEquals(7.8, results.get(1).getValue(), 0.001);
    }

    @Test
    void extractResultsRestoresDroppedDecimalForLymAndWbc() {
        BloodTest bloodTest = new BloodTest();
        bloodTest.setId(1L);
        Map<String, BloodParameter> catalog = Map.of(
                "lym", parameter("LYM", "10^9/L"),
                "wbc", parameter("WBC", "10^9/L"));

        when(bloodTestRepository.findById(1L)).thenReturn(Optional.of(bloodTest));
        when(bloodParameterRepository.findByNameIgnoreCase(anyString())).thenAnswer(call -> Optional.ofNullable(
                catalog.get(((String) call.getArgument(0)).toLowerCase(Locale.ROOT))));
        when(ocrService.extractText(any())).thenReturn("""
                LYM 14 1.1-3.2
                WBC 43 3.7-10
                """);

        List<BloodTestResult> results = reportExtractionService.extractResults(1L, jpegBytes());

        assertEquals(2, results.size());
        assertEquals("LYM", results.get(0).getParameter().getName());
        assertEquals("1.4", results.get(0).getRawValue());
        assertEquals(1.4, results.get(0).getValue(), 0.001);
        assertEquals("WBC", results.get(1).getParameter().getName());
        assertEquals("4.3", results.get(1).getRawValue());
        assertEquals(4.3, results.get(1).getValue(), 0.001);
    }

    @Test
    void extractResultsParsesLymAndGranPercentRows() {
        BloodTest bloodTest = new BloodTest();
        bloodTest.setId(1L);
        Map<String, BloodParameter> catalog = Map.of(
                "lym", parameter("LYM", "10^9/L"),
                "lym%", parameter("LYM%", "%"),
                "gran", parameter("GRAN", "10^9/L"),
                "gran%", parameter("GRAN%", "%"));

        when(bloodTestRepository.findById(1L)).thenReturn(Optional.of(bloodTest));
        when(bloodParameterRepository.findByNameIgnoreCase(anyString())).thenAnswer(call -> Optional.ofNullable(
                catalog.get(((String) call.getArgument(0)).toLowerCase(Locale.ROOT))));
        when(ocrService.extractText(any())).thenReturn("""
                LYM# (10*3/uL) 3.5 0.8-4
                LYM% (%) 4444 20 - 40
                GRAN# (10*3/uL) 3.9 2-7
                GRAN% (%) v 49.9 50 - 70
                """);

        List<BloodTestResult> results = reportExtractionService.extractResults(1L, jpegBytes());

        assertEquals(4, results.size());
        assertEquals("LYM", results.get(0).getParameter().getName());
        assertEquals(3.5, results.get(0).getValue(), 0.001);
        assertEquals("LYM%", results.get(1).getParameter().getName());
        assertEquals("44.4", results.get(1).getRawValue());
        assertEquals(44.4, results.get(1).getValue(), 0.001);
        assertEquals("GRAN", results.get(2).getParameter().getName());
        assertEquals(3.9, results.get(2).getValue(), 0.001);
        assertEquals("GRAN%", results.get(3).getParameter().getName());
        assertEquals("49.9", results.get(3).getRawValue());
        assertEquals(49.9, results.get(3).getValue(), 0.001);
    }

    private byte[] jpegBytes() {
        return new byte[]{(byte) 0xFF, (byte) 0xD8, (byte) 0xFF, (byte) 0xE0, 0, 0x10, 'J', 'F', 'I', 'F'};
    }

    private BloodParameter parameter(String name, String unit) {
        BloodParameter parameter = new BloodParameter();
        parameter.setName(name);
        parameter.setDefaultUnit(unit);
        return parameter;
    }

    private byte[] pdfWith(String... lines) {
        try (PDDocument document = new PDDocument()) {
            PDPage page = new PDPage();
            document.addPage(page);
            try (PDPageContentStream content = new PDPageContentStream(document, page)) {
                content.beginText();
                content.setFont(new PDType1Font(Standard14Fonts.FontName.HELVETICA), 12);
                content.newLineAtOffset(50, 700);
                for (String line : lines) {
                    content.showText(line);
                    content.newLineAtOffset(0, -20);
                }
                content.endText();
            }
            ByteArrayOutputStream out = new ByteArrayOutputStream();
            document.save(out);
            return out.toByteArray();
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
