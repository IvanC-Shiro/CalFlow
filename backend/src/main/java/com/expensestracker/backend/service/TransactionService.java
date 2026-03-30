package com.expensestracker.backend.service;

import com.expensestracker.backend.model.Transaction;
import com.expensestracker.backend.repository.TransactionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final TransactionRepository repo;

    public List<Transaction> getByDate(LocalDate date, Long userId) {
        return repo.findByDateAndUserId(date, userId);
    }

    public List<Transaction> getByMonth(int year, int month, Long userId) {
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        return repo.findByDateBetweenAndUserId(start, end, userId);
    }

    public Transaction add(Transaction t) {
        return repo.save(t);
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }

    public Transaction update(Long id, Transaction updated) {
        updated.setId(id);
        return repo.save(updated);
    }

    public List<Transaction> getAll(Long userId) {
        return repo.findByUserId(userId);
    }
}