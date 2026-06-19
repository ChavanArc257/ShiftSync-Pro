package com.shiftsync.repository;

import com.shiftsync.model.Employee;
import com.shiftsync.model.Role;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    Optional<Employee> findByEmail(String email);
    List<Employee> findByRole(Role role);
    List<Employee> findByDepartment(String department);
    boolean existsByEmail(String email);
}
