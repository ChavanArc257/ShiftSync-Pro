package com.shiftsync.config;

import com.shiftsync.model.Employee;
import com.shiftsync.model.Role;
import com.shiftsync.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        // Create default ADMIN if none exists
        if (!employeeRepository.existsByEmail("admin@shiftsync.com")) {
            Employee admin = Employee.builder()
                    .name("System Admin")
                    .email("admin@shiftsync.com")
                    .password(passwordEncoder.encode("admin123"))
                    .phone("9999999999")
                    .department("Management")
                    .role(Role.ADMIN)
                    .build();
            employeeRepository.save(admin);
            log.info("✅ Default ADMIN created: admin@shiftsync.com / admin123");
        }

        // Create default MANAGER
        if (!employeeRepository.existsByEmail("manager@shiftsync.com")) {
            Employee manager = Employee.builder()
                    .name("John Manager")
                    .email("manager@shiftsync.com")
                    .password(passwordEncoder.encode("manager123"))
                    .phone("8888888888")
                    .department("Operations")
                    .role(Role.MANAGER)
                    .build();
            employeeRepository.save(manager);
            log.info("✅ Default MANAGER created: manager@shiftsync.com / manager123");
        }

        // Create default EMPLOYEE
        if (!employeeRepository.existsByEmail("emp@shiftsync.com")) {
            Employee employee = Employee.builder()
                    .name("Jane Employee")
                    .email("emp@shiftsync.com")
                    .password(passwordEncoder.encode("emp123"))
                    .phone("7777777777")
                    .department("Engineering")
                    .role(Role.EMPLOYEE)
                    .build();
            employeeRepository.save(employee);
            log.info("✅ Default EMPLOYEE created: emp@shiftsync.com / emp123");
        }
    }
}
