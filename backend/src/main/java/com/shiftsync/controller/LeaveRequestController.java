package com.shiftsync.controller;

import com.shiftsync.dto.LeaveRequestDTO;
import com.shiftsync.service.LeaveRequestService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/leaves")
@RequiredArgsConstructor
public class LeaveRequestController {

    private final LeaveRequestService leaveRequestService;

    // Employee applies for leave (added to Singly Linked List queue)
    @PostMapping("/apply")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLOYEE')")
    public ResponseEntity<LeaveRequestDTO.Response> applyLeave(
            @Valid @RequestBody LeaveRequestDTO.Request request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(leaveRequestService.applyLeave(request));
    }

    // Get all leave requests (ADMIN/MANAGER)
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<LeaveRequestDTO.Response>> getAllLeaves() {
        return ResponseEntity.ok(leaveRequestService.getAllLeaveRequests());
    }

    // Get pending leave requests
    @GetMapping("/pending")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<List<LeaveRequestDTO.Response>> getPendingLeaves() {
        return ResponseEntity.ok(leaveRequestService.getPendingLeaves());
    }

    // Get leaves for a specific employee
    @GetMapping("/employee/{employeeId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER', 'EMPLOYEE')")
    public ResponseEntity<List<LeaveRequestDTO.Response>> getLeavesByEmployee(
            @PathVariable Long employeeId) {
        return ResponseEntity.ok(leaveRequestService.getLeavesByEmployee(employeeId));
    }

    // ADMIN/MANAGER — approve or reject a specific leave
    @PutMapping("/{id}/decision")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<LeaveRequestDTO.Response> approveOrReject(
            @PathVariable Long id,
            @RequestBody LeaveRequestDTO.ApprovalRequest request) {
        return ResponseEntity.ok(leaveRequestService.approveOrRejectLeave(id, request));
    }

    // Process next pending leave from queue (FIFO)
    @PostMapping("/process-next")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<LeaveRequestDTO.Response> processNextPending(
            @RequestBody LeaveRequestDTO.ApprovalRequest request) {
        return ResponseEntity.ok(leaveRequestService.processNextPending(request));
    }

    // Get pending queue size
    @GetMapping("/queue-size")
    @PreAuthorize("hasAnyRole('ADMIN', 'MANAGER')")
    public ResponseEntity<String> getQueueSize() {
        return ResponseEntity.ok("Pending leave requests in queue: " + leaveRequestService.getPendingQueueSize());
    }
}
