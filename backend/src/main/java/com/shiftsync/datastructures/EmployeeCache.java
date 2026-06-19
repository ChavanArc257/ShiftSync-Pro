package com.shiftsync.datastructures;

import com.shiftsync.model.Employee;

import java.util.Collection;
import java.util.HashMap;
import java.util.Map;

/**
 * HashMap — used for O(1) employee lookup by ID.
 * Acts as an in-memory cache to avoid repeated DB calls during
 * shift scheduling and attendance processing.
 */
public class EmployeeCache {

    private final Map<Long, Employee> cacheById = new HashMap<>();
    private final Map<String, Employee> cacheByEmail = new HashMap<>();

    // Add or update employee in cache
    public void put(Employee employee) {
        cacheById.put(employee.getId(), employee);
        cacheByEmail.put(employee.getEmail(), employee);
    }

    // O(1) lookup by ID
    public Employee getById(Long id) {
        return cacheById.get(id);
    }

    // O(1) lookup by email
    public Employee getByEmail(String email) {
        return cacheByEmail.get(email);
    }

    // Check if employee exists
    public boolean containsId(Long id) {
        return cacheById.containsKey(id);
    }

    // Remove from cache
    public void remove(Long id) {
        Employee emp = cacheById.remove(id);
        if (emp != null) {
            cacheByEmail.remove(emp.getEmail());
        }
    }

    // Get all cached employees
    public Collection<Employee> getAll() {
        return cacheById.values();
    }

    // Cache size
    public int size() {
        return cacheById.size();
    }

    // Clear entire cache
    public void clear() {
        cacheById.clear();
        cacheByEmail.clear();
    }
}
