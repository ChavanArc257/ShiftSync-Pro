package com.shiftsync.repository;

import com.shiftsync.model.Shift;
import com.shiftsync.model.ShiftStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface ShiftRepository extends JpaRepository<Shift, Long> {
    List<Shift> findByEmployeeId(Long employeeId);
    List<Shift> findByShiftDate(LocalDate date);
    List<Shift> findByEmployeeIdAndShiftDateBetween(Long employeeId, LocalDate from, LocalDate to);
    List<Shift> findByStatus(ShiftStatus status);

    @Query("SELECT s FROM Shift s WHERE s.shiftDate BETWEEN :from AND :to")
    List<Shift> findShiftsBetweenDates(LocalDate from, LocalDate to);
}
