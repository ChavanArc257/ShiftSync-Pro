package com.shiftsync.dto;

import com.shiftsync.model.ShiftStatus;
import com.shiftsync.model.ShiftType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

public class ShiftDTO {

    @Data
    public static class Request {
        @NotNull
        private Long employeeId;

        @NotNull
        private LocalDate shiftDate;

        @NotNull
        private LocalTime startTime;

        @NotNull
        private LocalTime endTime;

        @NotNull
        private ShiftType shiftType;

        private String notes;
    }

    @Data
    public static class Response {
        private Long id;
        private Long employeeId;
        private String employeeName;
        private LocalDate shiftDate;
        private LocalTime startTime;
        private LocalTime endTime;
        private ShiftType shiftType;
        private ShiftStatus status;
        private String notes;
    }
}
