package com.student.service;

import java.util.List;

import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.student.entity.StudentMark;
import com.student.repository.StudentMarkRepository;

@Service
@Transactional
public class StudentMarkService {

    private final StudentMarkRepository repository;

    public StudentMarkService(StudentMarkRepository repository) {
        this.repository = repository;
    }

    public List<StudentMark> getAll() {
        return repository.findAll();
    }

    public StudentMark getById(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Mark record not found with ID: " + id));
    }

    public StudentMark create(StudentMark mark) {
        mark.setMarkId(null);
        validateSubject(mark.getSubject());
        return repository.save(mark);
    }

    public StudentMark update(Integer id, StudentMark updated) {
        StudentMark existing = getById(id);
        validateSubject(updated.getSubject());
        existing.setUsn(updated.getUsn());
        existing.setStudentName(updated.getStudentName());
        existing.setSubject(updated.getSubject());
        existing.setMarks(updated.getMarks());
        existing.setExamDate(updated.getExamDate());
        return repository.save(existing);
    }

    public void delete(Integer id) {
        StudentMark existing = getById(id);
        repository.delete(existing);
    }

    public List<StudentMark> findByMinimumMarks(Integer minMarks) {
        if (minMarks == null || minMarks < 0 || minMarks > 100) {
            throw new IllegalArgumentException("Minimum marks must be between 0 and 100");
        }
        return repository.findByMarksGreaterThanEqualOrderByMarksDesc(minMarks);
    }

    public List<StudentMark> findBySubject(String subject) {
        if (subject == null || subject.isBlank()) {
            throw new IllegalArgumentException("Please select a subject");
        }
        validateSubject(subject);
        return repository.findBySubjectIgnoreCaseOrderByMarksDesc(subject.trim());
    }

    public List<StudentMark> getTopScorers(Integer limit) {
        if (limit == null || limit < 1 || limit > 100) {
            throw new IllegalArgumentException("Top scorers limit must be between 1 and 100");
        }
        return repository.findAllByOrderByMarksDesc(PageRequest.of(0, limit));
    }

    private void validateSubject(String subject) {
        List<String> subjects = List.of(
                "Kannada", "English", "Mathematics", "Physics",
                "Chemistry", "Computer Science", "DBMS", "Java");
        boolean valid = subjects.stream().anyMatch(s -> s.equalsIgnoreCase(subject));
        if (!valid) {
            throw new IllegalArgumentException("Select a valid subject from the subject dropdown");
        }
    }
}
