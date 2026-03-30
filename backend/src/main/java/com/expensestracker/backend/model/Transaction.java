package com.expensestracker.backend.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalTime;

@Data
@Entity
@Table(name = "transactions")
public class Transaction {

    @Column(name = "user_id")
    private Long userId;

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String title;
    private Double amount;

    @Enumerated(EnumType.STRING)
    private TransactionType type;

    private String category;
    private LocalDate date;
    private LocalTime time;

    public enum TransactionType {
        income, expense
    }
}