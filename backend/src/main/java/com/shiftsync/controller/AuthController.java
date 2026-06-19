package com.shiftsync.controller;

import com.shiftsync.dto.EmployeeDTO;
import com.shiftsync.model.Employee;
import com.shiftsync.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import com.shiftsync.service.EmployeeService;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AuthController {

    private final EmployeeRepository employeeRepository;
    private final EmployeeService employeeService;

    @GetMapping("/employees/me")
    public ResponseEntity<EmployeeDTO.Response> getCurrentUser(@AuthenticationPrincipal UserDetails userDetails) {
        Employee employee = employeeRepository.findByEmail(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("User not found"));
        return ResponseEntity.ok(employeeService.toResponse(employee));
    }
}
