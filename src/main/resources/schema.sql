CREATE DATABASE IF NOT EXISTS student_marks_db;
USE student_marks_db;

CREATE TABLE IF NOT EXISTS student_marks (
    mark_id INT PRIMARY KEY AUTO_INCREMENT,
    usn VARCHAR(20) NOT NULL,
    student_name VARCHAR(80) NOT NULL,
    subject VARCHAR(60) NOT NULL,
    marks INT NOT NULL CHECK (marks BETWEEN 0 AND 100),
    exam_date DATE NOT NULL
);
