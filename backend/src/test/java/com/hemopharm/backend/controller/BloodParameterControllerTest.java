package com.hemopharm.backend.controller;

import com.hemopharm.backend.exception.NotFoundException;
import com.hemopharm.backend.model.BloodParameter;
import com.hemopharm.backend.service.BloodParameterService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.util.List;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(BloodParameterController.class)
@AutoConfigureMockMvc(addFilters = false)
class BloodParameterControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @MockitoBean
    private BloodParameterService bloodParameterService;

    @Test
    void getParameters_returnsParametersWithMaxLimit() throws Exception {
        BloodParameter parameter = new BloodParameter();
        parameter.setId(1L);
        parameter.setName("Глукоза");
        parameter.setDefaultUnit("mmol/L");
        parameter.setCategory("Глуциден статус");
        parameter.setMinLimit(3.9);
        parameter.setMaxLimit(6.1);
        when(bloodParameterService.getParameters()).thenReturn(List.of(parameter));

        mockMvc.perform(get("/api/parameters"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].name").value("Глукоза"))
                .andExpect(jsonPath("$[0].category").value("Глуциден статус"))
                .andExpect(jsonPath("$[0].minLimit").value(3.9))
                .andExpect(jsonPath("$[0].maxLimit").value(6.1))
                .andExpect(jsonPath("$[0].referenceRanges").doesNotExist());
    }

    @Test
    void getParameter_returnsParameter() throws Exception {
        BloodParameter parameter = new BloodParameter();
        parameter.setId(1L);
        parameter.setName("Glucose");
        when(bloodParameterService.getParameter(1L)).thenReturn(parameter);

        mockMvc.perform(get("/api/parameters/1"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.name").value("Glucose"));
    }

    @Test
    void getParameter_returns404WhenMissing() throws Exception {
        when(bloodParameterService.getParameter(9L))
                .thenThrow(new NotFoundException("Blood parameter 9 not found"));

        mockMvc.perform(get("/api/parameters/9"))
                .andExpect(status().isNotFound());
    }
}
