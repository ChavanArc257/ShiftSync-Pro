package com.shiftsync.datastructures;

import com.shiftsync.model.ShiftType;

/**
 * Circular Linked List — used for rotating shift types cyclically.
 * Employees rotate through MORNING → AFTERNOON → NIGHT → MORNING...
 * The circular structure naturally models this rotation without boundary checks.
 */
public class ShiftRotationList {

    private Node head;
    private Node current;
    private int size;

    private static class Node {
        ShiftType shiftType;
        Node next;

        Node(ShiftType shiftType) {
            this.shiftType = shiftType;
        }
    }

    public ShiftRotationList() {
        // Initialize with standard rotation: MORNING → AFTERNOON → NIGHT
        addShiftType(ShiftType.MORNING);
        addShiftType(ShiftType.AFTERNOON);
        addShiftType(ShiftType.NIGHT);
        current = head;
    }

    private void addShiftType(ShiftType shiftType) {
        Node newNode = new Node(shiftType);
        if (head == null) {
            head = newNode;
            newNode.next = head; // Points to itself
        } else {
            Node temp = head;
            while (temp.next != head) {
                temp = temp.next;
            }
            temp.next = newNode;
            newNode.next = head; // Circular link back to head
        }
        size++;
    }

    // Get the next shift in rotation
    public ShiftType getNextShift() {
        ShiftType type = current.shiftType;
        current = current.next;
        return type;
    }

    // Get next N shifts in rotation (for weekly planning)
    public java.util.List<ShiftType> getNextNShifts(int n) {
        java.util.List<ShiftType> result = new java.util.ArrayList<>();
        Node temp = current;
        for (int i = 0; i < n; i++) {
            result.add(temp.shiftType);
            temp = temp.next;
        }
        return result;
    }

    // Reset rotation to MORNING
    public void reset() {
        current = head;
    }

    public int getSize() {
        return size;
    }
}
