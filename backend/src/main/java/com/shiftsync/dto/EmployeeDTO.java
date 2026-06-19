package com.shiftsync.dto;

import com.shiftsync.model.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

public class EmployeeDTO {

    @Data
    public static class Request {
        @NotBlank(message = "Name is required")
        private String name;

        @Email(message = "Valid email required")
        @NotBlank(message = "Email is required")
        private String email;

        @NotBlank(message = "Password is required")
        private String password;

        private String phone;
        private String department;

        @NotNull(message = "Role is required")
        private Role role;
    }

    @Data
    public static class Response {
        private Long id;
        private String name;
        private String email;
        private String phone;
        private String department;
        private Role role;
    }

    @Data
    public static class UpdateRequest {
        private String name;
        private String phone;
        private String department;
        private Role role;
    }
}
