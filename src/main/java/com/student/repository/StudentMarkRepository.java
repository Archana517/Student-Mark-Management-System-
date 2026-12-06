package com.student.repository;

import java.util.List;

import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.student.entity.StudentMark;

@Repository
public interface StudentMarkRepository extends JpaRepository<StudentMark, Integer> {
    List<StudentMark> findByMarksGreaterThanEqualOrderByMarksDesc(Integer minMarks);
    List<StudentMark> findBySubjectIgnoreCaseOrderByMarksDesc(String subject);
    List<StudentMark> findAllByOrderByMarksDesc(Pageable pageable);
}
