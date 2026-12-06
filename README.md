# Student Mark Management System

A Spring Boot 3.4.5 + Java 17 + MySQL + Spring Data JPA REST API with a Bootstrap 5 and Vanilla JavaScript frontend.

## Features

- Add, display, edit and delete student mark records.
- Correct table columns: Mark ID, USN, Student Name, Subject, Marks, Exam Date, Actions.
- Student name input blocks numbers and special characters while typing. Only English letters and spaces are accepted.
- Subject is selected from a dropdown.
- Marks validation from 0 to 100.
- Reports: minimum marks, subject-wise marks, and top scorers.
- Four backend layers: Entity, Repository, Service and REST Controller.
- JSON validation errors and correct HTTP statuses (201 create, 200 read/update, 204 delete, 400 invalid input, 404 missing record).

## Software required

- JDK 17
- Eclipse IDE for Enterprise Java and Web Developers (or Eclipse with Maven support)
- MySQL Server 8.x and MySQL Workbench (or another MySQL client)
- Internet connection on the first Maven build so Maven can download dependencies and Bootstrap CDN can load.

## Import into Eclipse

1. Extract `StudentMarkManagementSystem.zip`.
2. Open Eclipse.
3. Select **File → Import → Maven → Existing Maven Projects**.
4. Browse to the extracted `StudentMarkManagementSystem` folder.
5. Select the `pom.xml` project and click **Finish**.
6. Wait until Maven finishes downloading dependencies.
7. In Project Explorer, right-click the project → **Maven → Update Project** → select the project → **OK**.
8. Confirm **Project → Properties → Java Compiler** uses Java 17. If needed, set **Java Build Path → Libraries** to a JDK 17 execution environment.

## Configure MySQL

1. Start the MySQL Server service.
2. Open MySQL Workbench and connect to your local server.
3. Run the SQL in `src/main/resources/schema.sql` (or let the application create the database automatically).
4. Open `src/main/resources/application.properties`.
5. Set the username and password for your own MySQL installation. Example:

   ```properties
   spring.datasource.username=root
   spring.datasource.password=YOUR_MYSQL_PASSWORD
   ```

   Do not use the example text literally. Replace it with your actual MySQL password. If your MySQL root account has no password, leave the password value empty.

6. Save the file.

The database URL creates the `student_marks_db` database if it does not exist. Hibernate creates/updates the `student_marks` table.

## Run

1. In Eclipse, open `StudentMarkManagementApplication.java`.
2. Right-click → **Run As → Java Application** (or **Spring Boot App** if Spring Tools is installed).
3. Wait for the console message indicating Tomcat started on port 8080.
4. Open: http://localhost:8080/

If port 8080 is already in use, stop the other application or change `server.port` in `application.properties`.

### Optional: run without MySQL using H2 for a quick UI test

In Eclipse: **Run → Run Configurations → Java Application → Arguments → VM arguments**, add:

```text
-Dspring.profiles.active=h2
```

This uses a temporary in-memory database. Data is erased when the application stops. Use the default MySQL profile for the assessed database demonstration.

## REST API endpoints

Base URL: `/api/v1/marks`

| Method | Endpoint | Purpose | Success |
|---|---|---|---|
| GET | `/api/v1/marks` | List all marks | 200 |
| GET | `/api/v1/marks/{id}` | Get one mark | 200 |
| POST | `/api/v1/marks` | Add a mark | 201 |
| PUT | `/api/v1/marks/{id}` | Update a mark | 200 |
| DELETE | `/api/v1/marks/{id}` | Delete a mark | 204 |
| GET | `/api/v1/marks/reports/threshold?minMarks=40` | Marks greater than or equal to threshold | 200 |
| GET | `/api/v1/marks/reports/subject?subject=Kannada` | Subject report | 200 |
| GET | `/api/v1/marks/reports/top?limit=5` | Top scorers | 200 |

### Example JSON for POST /api/v1/marks

```json
{
  "usn": "4AL24CS035",
  "studentName": "Archana",
  "subject": "Java",
  "marks": 85,
  "examDate": "2026-12-05"
}
```

Do not send `markId` when creating a record; the database generates it.

## Important notes

- The USN is stored as text because it contains letters and digits.
- Mark ID is the auto-generated database primary key.
- A student can have multiple subject records, so USN is not unique.
- The allowed subjects are defined in the HTML dropdown and validated by the service.
- If MySQL reports `Access denied`, the username/password in `application.properties` must match your local MySQL account.
- If MySQL reports `Communications link failure` or connection refused, start the MySQL Server service and verify that it is listening on port 3306.
