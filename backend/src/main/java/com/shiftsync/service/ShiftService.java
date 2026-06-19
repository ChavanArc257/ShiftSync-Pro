package com.shiftsync.service;

import com.shiftsync.datastructures.ShiftDoublyLinkedList;
import com.shiftsync.datastructures.ShiftRotationList;
import com.shiftsync.dto.ShiftDTO;
import com.shiftsync.exception.ResourceNotFoundException;
import com.shiftsync.model.Employee;
import com.shiftsync.model.Shift;
import com.shiftsync.model.ShiftStatus;
import com.shiftsync.model.ShiftType;
import com.shiftsync.repository.ShiftRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ShiftService {

    private final ShiftRepository shiftRepository;
    private final EmployeeService employeeService;

    // Circular Linked List for automatic shift rotation
    private final ShiftRotationList rotationList = new ShiftRotationList();

    public ShiftDTO.Response createShift(ShiftDTO.Request request) {
        Employee employee = employeeService.getEntityById(request.getEmployeeId());

        Shift shift = Shift.builder()
                .employee(employee)
                .shiftDate(request.getShiftDate())
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .shiftType(request.getShiftType())
                .status(ShiftStatus.SCHEDULED)
                .notes(request.getNotes())
                .build();

        return toResponse(shiftRepository.save(shift));
    }

    public ShiftDTO.Response getShiftById(Long id) {
        Shift shift = shiftRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shift not found with id: " + id));
        return toResponse(shift);
    }

    public List<ShiftDTO.Response> getShiftsByEmployee(Long employeeId) {
        // Use Doubly Linked List for bidirectional traversal
        ShiftDoublyLinkedList dll = new ShiftDoublyLinkedList();
        shiftRepository.findByEmployeeId(employeeId).forEach(dll::addShift);

        return dll.getAllShifts()
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<ShiftDTO.Response> getShiftsByDate(LocalDate date) {
        return shiftRepository.findByShiftDate(date)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<ShiftDTO.Response> getShiftsBetweenDates(LocalDate from, LocalDate to) {
        return shiftRepository.findShiftsBetweenDates(from, to)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // Auto-generate weekly shifts for an employee using Circular Linked List rotation
    public List<ShiftDTO.Response> generateWeeklyShifts(Long employeeId, LocalDate startDate) {
        Employee employee = employeeService.getEntityById(employeeId);
        List<ShiftType> weeklyRotation = rotationList.getNextNShifts(7);

        List<Shift> shifts = new java.util.ArrayList<>();
        for (int i = 0; i < 5; i++) { // Mon–Fri
            ShiftType type = weeklyRotation.get(i);
            Shift shift = Shift.builder()
                    .employee(employee)
                    .shiftDate(startDate.plusDays(i))
                    .shiftType(type)
                    .startTime(getStartTimeForType(type))
                    .endTime(getEndTimeForType(type))
                    .status(ShiftStatus.SCHEDULED)
                    .notes("Auto-generated weekly shift")
                    .build();
            shifts.add(shift);
        }

        return shiftRepository.saveAll(shifts)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // Check if employee has conflicting shifts (< 8hr gap) using Doubly Linked List
    public boolean hasShiftConflict(Long employeeId) {
        ShiftDoublyLinkedList dll = new ShiftDoublyLinkedList();
        shiftRepository.findByEmployeeId(employeeId).forEach(dll::addShift);
        return dll.hasConflict();
    }

    public ShiftDTO.Response updateShiftStatus(Long id, ShiftStatus status) {
        Shift shift = shiftRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Shift not found with id: " + id));
        shift.setStatus(status);
        return toResponse(shiftRepository.save(shift));
    }

    public void deleteShift(Long id) {
        if (!shiftRepository.existsById(id)) {
            throw new ResourceNotFoundException("Shift not found with id: " + id);
        }
        shiftRepository.deleteById(id);
    }

    private java.time.LocalTime getStartTimeForType(ShiftType type) {
        return switch (type) {
            case MORNING -> java.time.LocalTime.of(6, 0);
            case AFTERNOON -> java.time.LocalTime.of(14, 0);
            case NIGHT -> java.time.LocalTime.of(22, 0);
        };
    }

    private java.time.LocalTime getEndTimeForType(ShiftType type) {
        return switch (type) {
            case MORNING -> java.time.LocalTime.of(14, 0);
            case AFTERNOON -> java.time.LocalTime.of(22, 0);
            case NIGHT -> java.time.LocalTime.of(6, 0);
        };
    }

    public ShiftDTO.Response toResponse(Shift shift) {
        ShiftDTO.Response response = new ShiftDTO.Response();
        response.setId(shift.getId());
        response.setEmployeeId(shift.getEmployee().getId());
        response.setEmployeeName(shift.getEmployee().getName());
        response.setShiftDate(shift.getShiftDate());
        response.setStartTime(shift.getStartTime());
        response.setEndTime(shift.getEndTime());
        response.setShiftType(shift.getShiftType());
        response.setStatus(shift.getStatus());
        response.setNotes(shift.getNotes());
        return response;
    }
}
