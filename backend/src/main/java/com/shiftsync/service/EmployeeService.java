package com.shiftsync.service;

import com.shiftsync.datastructures.EmployeeCache;
import com.shiftsync.dto.EmployeeDTO;
import com.shiftsync.exception.ResourceNotFoundException;
import com.shiftsync.model.Employee;
import com.shiftsync.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final PasswordEncoder passwordEncoder;

    // HashMap-based cache for O(1) lookups
    private final EmployeeCache employeeCache = new EmployeeCache();

    public EmployeeDTO.Response createEmployee(EmployeeDTO.Request request) {
        if (employeeRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already registered: " + request.getEmail());
        }

        Employee employee = Employee.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .phone(request.getPhone())
                .department(request.getDepartment())
                .role(request.getRole())
                .build();

        Employee saved = employeeRepository.save(employee);
        employeeCache.put(saved); // Cache after saving
        return toResponse(saved);
    }

    public EmployeeDTO.Response getEmployeeById(Long id) {
        // Try cache first (O(1))
        Employee cached = employeeCache.getById(id);
        if (cached != null) return toResponse(cached);

        // Fallback to DB
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        employeeCache.put(employee);
        return toResponse(employee);
    }

    public List<EmployeeDTO.Response> getAllEmployees() {
        return employeeRepository.findAll()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public EmployeeDTO.Response updateEmployee(Long id, EmployeeDTO.UpdateRequest request) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        if (request.getName() != null) employee.setName(request.getName());
        if (request.getPhone() != null) employee.setPhone(request.getPhone());
        if (request.getDepartment() != null) employee.setDepartment(request.getDepartment());
        if (request.getRole() != null) employee.setRole(request.getRole());

        Employee updated = employeeRepository.save(employee);
        employeeCache.put(updated); // Update cache
        return toResponse(updated);
    }

    public void deleteEmployee(Long id) {
        if (!employeeRepository.existsById(id)) {
            throw new ResourceNotFoundException("Employee not found with id: " + id);
        }
        employeeRepository.deleteById(id);
        employeeCache.remove(id); // Remove from cache
    }

    // Map entity to response DTO
    public EmployeeDTO.Response toResponse(Employee employee) {
        EmployeeDTO.Response response = new EmployeeDTO.Response();
        response.setId(employee.getId());
        response.setName(employee.getName());
        response.setEmail(employee.getEmail());
        response.setPhone(employee.getPhone());
        response.setDepartment(employee.getDepartment());
        response.setRole(employee.getRole());
        return response;
    }

    public Employee getEntityById(Long id) {
        Employee cached = employeeCache.getById(id);
        if (cached != null) return cached;
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
    }
}
