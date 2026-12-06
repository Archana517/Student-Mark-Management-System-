package com.student.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.student.entity.StudentMark;
import com.student.service.StudentMarkService;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

@RestController
@RequestMapping("/api/v1/marks")
@Validated
public class StudentMarkController {

    private final StudentMarkService service;

    public StudentMarkController(StudentMarkService service) {
        this.service = service;
    }

    @GetMapping
    public ResponseEntity<List<StudentMark>> getAllMarks() {
        return ResponseEntity.ok(service.getAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudentMark> getMarkById(@PathVariable Integer id) {
        return ResponseEntity.ok(service.getById(id));
    }

    @PostMapping
    public ResponseEntity<StudentMark> addMark(@Valid @RequestBody StudentMark mark) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.create(mark));
    }

    @PutMapping("/{id}")
    public ResponseEntity<StudentMark> updateMark(
            @PathVariable Integer id, @Valid @RequestBody StudentMark mark) {
        return ResponseEntity.ok(service.update(id, mark));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMark(@PathVariable Integer id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/reports/threshold")
    public ResponseEntity<List<StudentMark>> thresholdReport(
            @RequestParam @Min(0) @Max(100) Integer minMarks) {
        return ResponseEntity.ok(service.findByMinimumMarks(minMarks));
    }

    @GetMapping("/reports/subject")
    public ResponseEntity<List<StudentMark>> subjectReport(@RequestParam String subject) {
        return ResponseEntity.ok(service.findBySubject(subject));
    }

    @GetMapping("/reports/top")
    public ResponseEntity<List<StudentMark>> topScorers(
            @RequestParam(defaultValue = "5") @Min(1) @Max(100) Integer limit) {
        return ResponseEntity.ok(service.getTopScorers(limit));
    }
}
