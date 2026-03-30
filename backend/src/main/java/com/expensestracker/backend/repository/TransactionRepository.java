package com.expensestracker.backend.repository;

import com.expensestracker.backend.model.Transaction;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    List<Transaction> findByUserId(Long userId);
    List<Transaction> findByDateAndUserId(LocalDate date, Long userId);
    List<Transaction> findByDateBetweenAndUserId(LocalDate start, LocalDate end, Long userId);
}