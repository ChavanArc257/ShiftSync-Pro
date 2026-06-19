package com.shiftsync.controller;

import com.shiftsync.dto.ShiftDTO;
import com.shiftsync.model.ShiftStatus;
import com.shiftsync.service.ShiftService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/shifts")
@RequiredArgsConstructor
public class ShiftController {

    private final ShiftService shiftService;

    // ADMIN/MANAGER — create shift
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ShiftDTO.Response> createShift(@Valid @RequestBody ShiftDTO.Request request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(shiftService.createShift(request));
    }

    // Get shift by ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLOYEE')")
    public ResponseEntity<ShiftDTO.Response> getShiftById(@PathVariable Long id) {
        return ResponseEntity.ok(shiftService.getShiftById(id));
    }

    // Get all shifts for an employee (uses Doubly Linked List internally)
    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLOYEE')")
    public ResponseEntity<List<ShiftDTO.Response>> getShiftsByEmployee(@PathVariable Long employeeId) {
        return ResponseEntity.ok(shiftService.getShiftsByEmployee(employeeId));
    }

    // Get shifts by date
    @GetMapping("/date/{date}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<ShiftDTO.Response>> getShiftsByDate(
            @PathVariable @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return ResponseEntity.ok(shiftService.getShiftsByDate(date));
    }

    // Get shifts between two dates
    @GetMapping("/range")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<ShiftDTO.Response>> getShiftsBetweenDates(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate to) {
        return ResponseEntity.ok(shiftService.getShiftsBetweenDates(from, to));
    }

    // Auto-generate weekly shifts using Circular Linked List rotation
    @PostMapping("/generate-weekly")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<ShiftDTO.Response>> generateWeeklyShifts(
            @RequestParam Long employeeId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate startDate) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(shiftService.generateWeeklyShifts(employeeId, startDate));
    }

    // Check if employee has shift conflicts
    @GetMapping("/conflict-check/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<String> checkConflict(@PathVariable Long employeeId) {
        boolean hasConflict = shiftService.hasShiftConflict(employeeId);
        return ResponseEntity.ok(hasConflict
                ? "Shift conflict detected for employee " + employeeId
                : "No conflicts found");
    }

    // Update shift status
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<ShiftDTO.Response> updateStatus(
            @PathVariable Long id,
            @RequestParam ShiftStatus status) {
        return ResponseEntity.ok(shiftService.updateShiftStatus(id, status));
    }

    // Delete shift
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<String> deleteShift(@PathVariable Long id) {
        shiftService.deleteShift(id);
        return ResponseEntity.ok("Shift deleted successfully");
    }
}
