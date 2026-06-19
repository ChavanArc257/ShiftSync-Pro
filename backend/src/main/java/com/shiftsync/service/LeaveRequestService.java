package com.shiftsync.service;

import com.shiftsync.datastructures.LeaveRequestQueue;
import com.shiftsync.dto.LeaveRequestDTO;
import com.shiftsync.exception.ResourceNotFoundException;
import com.shiftsync.model.Employee;
import com.shiftsync.model.LeaveRequest;
import com.shiftsync.model.LeaveStatus;
import com.shiftsync.repository.LeaveRequestRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class LeaveRequestService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final EmployeeService employeeService;

    // Singly Linked List queue — pending leave requests processed FIFO
    private final LeaveRequestQueue pendingQueue = new LeaveRequestQueue();

    public LeaveRequestDTO.Response applyLeave(LeaveRequestDTO.Request request) {
        Employee employee = employeeService.getEntityById(request.getEmployeeId());

        LeaveRequest leaveRequest = LeaveRequest.builder()
                .employee(employee)
                .fromDate(request.getFromDate())
                .toDate(request.getToDate())
                .leaveType(request.getLeaveType())
                .reason(request.getReason())
                .status(LeaveStatus.PENDING)
                .build();

        LeaveRequest saved = leaveRequestRepository.save(leaveRequest);
        pendingQueue.enqueue(saved); // Add to Singly Linked List queue
        return toResponse(saved);
    }

    // Process next pending leave (FIFO dequeue)
    public LeaveRequestDTO.Response processNextPending(LeaveRequestDTO.ApprovalRequest approvalRequest) {
        LeaveRequest next = pendingQueue.dequeue();
        if (next == null) {
            throw new RuntimeException("No pending leave requests in queue");
        }
        next.setStatus(approvalRequest.getStatus());
        next.setManagerComment(approvalRequest.getManagerComment());
        return toResponse(leaveRequestRepository.save(next));
    }

    public LeaveRequestDTO.Response approveOrRejectLeave(Long id, LeaveRequestDTO.ApprovalRequest request) {
        LeaveRequest leaveRequest = leaveRequestRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Leave request not found with id: " + id));

        leaveRequest.setStatus(request.getStatus());
        leaveRequest.setManagerComment(request.getManagerComment());
        return toResponse(leaveRequestRepository.save(leaveRequest));
    }

    public List<LeaveRequestDTO.Response> getAllLeaveRequests() {
        return leaveRequestRepository.findAll()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<LeaveRequestDTO.Response> getLeavesByEmployee(Long employeeId) {
        return leaveRequestRepository.findByEmployeeId(employeeId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<LeaveRequestDTO.Response> getPendingLeaves() {
        return leaveRequestRepository.findByStatus(LeaveStatus.PENDING)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public int getPendingQueueSize() {
        return pendingQueue.getSize();
    }

    public LeaveRequestDTO.Response toResponse(LeaveRequest lr) {
        LeaveRequestDTO.Response response = new LeaveRequestDTO.Response();
        response.setId(lr.getId());
        response.setEmployeeId(lr.getEmployee().getId());
        response.setEmployeeName(lr.getEmployee().getName());
        response.setFromDate(lr.getFromDate());
        response.setToDate(lr.getToDate());
        response.setLeaveType(lr.getLeaveType());
        response.setStatus(lr.getStatus());
        response.setReason(lr.getReason());
        response.setManagerComment(lr.getManagerComment());
        return response;
    }
}
