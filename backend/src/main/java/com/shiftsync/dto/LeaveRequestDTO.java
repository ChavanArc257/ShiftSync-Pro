package com.shiftsync.dto;

import com.shiftsync.model.LeaveStatus;
import com.shiftsync.model.LeaveType;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.time.LocalDate;

public class LeaveRequestDTO {

    @Data
    public static class Request {
        @NotNull
        private Long employeeId;

        @NotNull
        private LocalDate fromDate;

        @NotNull
        private LocalDate toDate;

        @NotNull
        private LeaveType leaveType;

        private String reason;
    }

    @Data
    public static class Response {
        private Long id;
        private Long employeeId;
        private String employeeName;
        private LocalDate fromDate;
        private LocalDate toDate;
        private LeaveType leaveType;
        private LeaveStatus status;
        private String reason;
        private String managerComment;
    }

    @Data
    public static class ApprovalRequest {
        @NotNull
        private LeaveStatus status;  // APPROVED or REJECTED
        private String managerComment;
    }
}
