package com.shiftsync.dto;

import com.shiftsync.model.AttendanceStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;
import java.time.LocalTime;

public class AttendanceDTO {

    @Data
    public static class CheckInRequest {
        @NotNull
        private Long employeeId;

        private LocalTime checkIn = LocalTime.now();
    }

    @Data
    public static class CheckOutRequest {
        @NotNull
        private Long employeeId;

        private LocalTime checkOut = LocalTime.now();
    }

    @Data
    public static class Response {
        private Long id;
        private Long employeeId;
        private String employeeName;
        private LocalDate date;
        private LocalTime checkIn;
        private LocalTime checkOut;
        private AttendanceStatus status;
        private String hoursWorked;
    }

    @Data
    public static class MonthlyReport {
        private Long employeeId;
        private String employeeName;
        private String month;
        private long totalDays;
        private long presentDays;
        private long absentDays;
        private long halfDays;
        private long leaveDays;
        private double attendancePercentage;
    }
}
