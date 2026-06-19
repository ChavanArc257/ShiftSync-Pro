package com.shiftsync.datastructures;

import com.shiftsync.model.LeaveRequest;

/**
 * Singly Linked List — used as a queue for pending leave requests.
 * New requests are appended to the end and processed from the front (FIFO).
 */
public class LeaveRequestQueue {

    private Node head;
    private int size;

    private static class Node {
        LeaveRequest leaveRequest;
        Node next;

        Node(LeaveRequest leaveRequest) {
            this.leaveRequest = leaveRequest;
        }
    }

    // Enqueue leave request at end
    public void enqueue(LeaveRequest leaveRequest) {
        Node newNode = new Node(leaveRequest);
        if (head == null) {
            head = newNode;
        } else {
            Node current = head;
            while (current.next != null) {
                current = current.next;
            }
            current.next = newNode;
        }
        size++;
    }

    // Dequeue (process) leave request from front
    public LeaveRequest dequeue() {
        if (head == null) return null;
        LeaveRequest data = head.leaveRequest;
        head = head.next;
        size--;
        return data;
    }

    // Peek at front without removing
    public LeaveRequest peek() {
        return head == null ? null : head.leaveRequest;
    }

    // Get all pending leave requests
    public java.util.List<LeaveRequest> getAllPending() {
        java.util.List<LeaveRequest> result = new java.util.ArrayList<>();
        Node current = head;
        while (current != null) {
            result.add(current.leaveRequest);
            current = current.next;
        }
        return result;
    }

    public boolean isEmpty() {
        return head == null;
    }

    public int getSize() {
        return size;
    }
}
