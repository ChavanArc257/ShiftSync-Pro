package com.shiftsync.service;

import com.shiftsync.dto.AttendanceDTO;
import com.shiftsync.exception.ResourceNotFoundException;
import com.shiftsync.model.Attendance;
import com.shiftsync.model.AttendanceStatus;
import com.shiftsync.model.Employee;
import com.shiftsync.repository.AttendanceRepository;
import com.shiftsync.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.YearMonth;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final EmployeeService employeeService;

    public AttendanceDTO.Response checkIn(AttendanceDTO.CheckInRequest request) {
        Employee employee = employeeService.getEntityById(request.getEmployeeId());
        LocalDate today = LocalDate.now();

        if (attendanceRepository.findByEmployeeIdAndDate(request.getEmployeeId(), today).isPresent()) {
            throw new RuntimeException("Already checked in for today");
        }

        Attendance attendance = Attendance.builder()
                .employee(employee)
                .date(today)
                .checkIn(request.getCheckIn() != null ? request.getCheckIn() : LocalTime.now())
                .status(AttendanceStatus.PRESENT)
                .build();

        return toResponse(attendanceRepository.save(attendance));
    }

    public AttendanceDTO.Response checkOut(AttendanceDTO.CheckOutRequest request) {
        LocalDate today = LocalDate.now();
        Attendance attendance = attendanceRepository
                .findByEmployeeIdAndDate(request.getEmployeeId(), today)
                .orElseThrow(() -> new RuntimeException("No check-in found for today"));

        LocalTime checkOut = request.getCheckOut() != null ? request.getCheckOut() : LocalTime.now();
        attendance.setCheckOut(checkOut);

        // If worked less than 4 hours → HALF_DAY
        long hoursWorked = Duration.between(attendance.getCheckIn(), checkOut).toHours();
        if (hoursWorked < 4) {
            attendance.setStatus(AttendanceStatus.HALF_DAY);
        }

        return toResponse(attendanceRepository.save(attendance));
    }

    public List<AttendanceDTO.Response> getAttendanceByEmployee(Long employeeId) {
        return attendanceRepository.findByEmployeeId(employeeId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public List<AttendanceDTO.Response> getAttendanceBetweenDates(LocalDate from, LocalDate to) {
        return attendanceRepository.findByDateBetween(from, to)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    // Generate monthly attendance report for an employee
    public AttendanceDTO.MonthlyReport generateMonthlyReport(Long employeeId, int year, int month) {
        Employee employee = employeeService.getEntityById(employeeId);
        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate from = yearMonth.atDay(1);
        LocalDate to = yearMonth.atEndOfMonth();

        long presentDays = attendanceRepository.countByEmployeeIdAndStatusAndDateBetween(
                employeeId, AttendanceStatus.PRESENT, from, to);
        long absentDays = attendanceRepository.countByEmployeeIdAndStatusAndDateBetween(
                employeeId, AttendanceStatus.ABSENT, from, to);
        long halfDays = attendanceRepository.countByEmployeeIdAndStatusAndDateBetween(
                employeeId, AttendanceStatus.HALF_DAY, from, to);
        long leaveDays = attendanceRepository.countByEmployeeIdAndStatusAndDateBetween(
                employeeId, AttendanceStatus.ON_LEAVE, from, to);

        long totalWorkingDays = yearMonth.lengthOfMonth();
        double percentage = totalWorkingDays > 0
                ? ((double) presentDays / totalWorkingDays) * 100 : 0;

        AttendanceDTO.MonthlyReport report = new AttendanceDTO.MonthlyReport();
        report.setEmployeeId(employeeId);
        report.setEmployeeName(employee.getName());
        report.setMonth(yearMonth.getMonth().name() + " " + year);
        report.setTotalDays(totalWorkingDays);
        report.setPresentDays(presentDays);
        report.setAbsentDays(absentDays);
        report.setHalfDays(halfDays);
        report.setLeaveDays(leaveDays);
        report.setAttendancePercentage(Math.round(percentage * 100.0) / 100.0);
        return report;
    }

    private AttendanceDTO.Response toResponse(Attendance a) {
        AttendanceDTO.Response response = new AttendanceDTO.Response();
        response.setId(a.getId());
        response.setEmployeeId(a.getEmployee().getId());
        response.setEmployeeName(a.getEmployee().getName());
        response.setDate(a.getDate());
        response.setCheckIn(a.getCheckIn());
        response.setCheckOut(a.getCheckOut());
        response.setStatus(a.getStatus());

        if (a.getCheckIn() != null && a.getCheckOut() != null) {
            long minutes = Duration.between(a.getCheckIn(), a.getCheckOut()).toMinutes();
            response.setHoursWorked(minutes / 60 + "h " + minutes % 60 + "m");
        }
        return response;
    }
}
