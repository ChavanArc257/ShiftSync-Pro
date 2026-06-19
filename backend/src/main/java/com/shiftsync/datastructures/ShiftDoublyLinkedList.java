package com.shiftsync.datastructures;

import com.shiftsync.model.Shift;

/**
 * Doubly Linked List — used for bidirectional traversal of shifts.
 * Allows navigating forward (next shift) and backward (previous shift)
 * efficiently, useful for weekly schedule views and conflict detection.
 */
public class ShiftDoublyLinkedList {

    private Node head;
    private Node tail;
    private int size;

    private static class Node {
        Shift shift;
        Node prev;
        Node next;

        Node(Shift shift) {
            this.shift = shift;
        }
    }

    // Add shift at end
    public void addShift(Shift shift) {
        Node newNode = new Node(shift);
        if (head == null) {
            head = tail = newNode;
        } else {
            tail.next = newNode;
            newNode.prev = tail;
            tail = newNode;
        }
        size++;
    }

    // Remove shift by ID
    public boolean removeShift(Long shiftId) {
        Node current = head;
        while (current != null) {
            if (current.shift.getId().equals(shiftId)) {
                if (current.prev != null) current.prev.next = current.next;
                else head = current.next;

                if (current.next != null) current.next.prev = current.prev;
                else tail = current.prev;

                size--;
                return true;
            }
            current = current.next;
        }
        return false;
    }

    // Get all shifts as a list (forward traversal)
    public java.util.List<Shift> getAllShifts() {
        java.util.List<Shift> result = new java.util.ArrayList<>();
        Node current = head;
        while (current != null) {
            result.add(current.shift);
            current = current.next;
        }
        return result;
    }

    // Get all shifts in reverse (backward traversal)
    public java.util.List<Shift> getAllShiftsReverse() {
        java.util.List<Shift> result = new java.util.ArrayList<>();
        Node current = tail;
        while (current != null) {
            result.add(current.shift);
            current = current.prev;
        }
        return result;
    }

    // Check if two consecutive shifts have a conflict (less than 8 hours gap)
    public boolean hasConflict() {
        Node current = head;
        while (current != null && current.next != null) {
            Shift s1 = current.shift;
            Shift s2 = current.next.shift;
            if (s1.getShiftDate().equals(s2.getShiftDate())) {
                long gap = java.time.Duration.between(s1.getEndTime(), s2.getStartTime()).toHours();
                if (gap < 8) return true;
            }
            current = current.next;
        }
        return false;
    }

    public int getSize() {
        return size;
    }
}
