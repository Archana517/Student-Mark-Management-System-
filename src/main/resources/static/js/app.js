
const API_URL = "/api/v1/marks";

const SUBJECTS = [
    "Kannada",
    "English",
    "Mathematics",
    "Physics",
    "Chemistry",
    "Computer Science",
    "DBMS",
    "Java",
    "ADA",
    "Microcontroller",
    "Data Structure"
];

const form = document.getElementById("markForm");
const tableBody = document.getElementById("marksTableBody");
const alertBox = document.getElementById("alertBox");
const nameInput = document.getElementById("studentName");

// Allow English letters and spaces only
nameInput.addEventListener("keydown", function (event) {
    const allowedKeys = [
        "Backspace", "Delete", "Tab", "ArrowLeft",
        "ArrowRight", "Home", "End", "Enter"
    ];

    if (allowedKeys.includes(event.key) ||
        event.ctrlKey || event.metaKey) return;

    if (!/^[a-zA-Z ]$/.test(event.key)) {
        event.preventDefault();
    }
});

nameInput.addEventListener("input", function () {
    const start = this.selectionStart;
    const oldValue = this.value;

    this.value = oldValue
        .replace(/[^a-zA-Z ]/g, "")
        .replace(/\s{2,}/g, " ");

    if (this.value !== oldValue && start !== null) {
        const position = Math.min(start, this.value.length);
        this.setSelectionRange(position, position);
    }
});

// Display alert messages
function showAlert(message, type = "success") {
    alertBox.textContent = message;
    alertBox.className = `alert alert-${type}`;
    window.scrollTo({ top: 0, behavior: "smooth" });

    window.setTimeout(() => {
        alertBox.classList.add("d-none");
    }, 5000);
}

// API request function
async function request(url, options = {}) {
    const response = await fetch(url, {
        headers: {
            "Content-Type": "application/json",
            ...(options.headers || {})
        },
        ...options
    });

    if (response.status === 204) {
        return null;
    }

    const text = await response.text();
    let data = null;

    if (text) {
        try {
            data = JSON.parse(text);
        } catch {
            data = text;
        }
    }

    if (!response.ok) {
        const message = data && data.message
            ? data.message
            : data && data.errors
                ? Object.values(data.errors).join(", ")
                : `Request failed (${response.status}).`;

        throw new Error(message);
    }

    return data;
}

// Format date
function formatDate(dateValue) {
    if (!dateValue) return "";
    return dateValue;
}

// Escape HTML
function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[character]);
}

// Display student records
function renderRows(records) {

    document.getElementById("recordCount").textContent =
        `${records.length} record${records.length === 1 ? "" : "s"}`;

    if (!records.length) {
        tableBody.innerHTML =
            '<tr><td colspan="7" class="text-center text-secondary py-4">No records found.</td></tr>';
        return;
    }

    tableBody.innerHTML = records.map(mark => `
        <tr>
            <td>${mark.markId}</td>
            <td>${escapeHtml(mark.usn)}</td>
            <td>${escapeHtml(mark.studentName)}</td>
            <td>${escapeHtml(mark.subject)}</td>

            <td>
                <span class="badge ${
                    mark.marks >= 85
                        ? "text-bg-success"
                        : mark.marks >= 35
                            ? "text-bg-primary"
                            : "text-bg-danger"
                }">${mark.marks}</span>
            </td>

            <td>${formatDate(mark.examDate)}</td>

            <td>
                <button
                    type="button"
                    class="btn btn-outline-primary action-btn me-1"
                    data-edit="${mark.markId}"
                    title="Edit">
                    <i class="bi bi-pencil-square"></i>
                </button>

                <button
                    type="button"
                    class="btn btn-outline-danger action-btn"
                    data-delete="${mark.markId}"
                    title="Delete">
                    <i class="bi bi-trash"></i>
                </button>
            </td>
        </tr>
    `).join("");
}

// Load student records
async function loadRecords(url = API_URL,
    heading = "All Student Records") {

    try {
        const records = await request(url);

        renderRows(records);

        document.getElementById("tableHeading").textContent =
            heading;

    } catch (error) {
        showAlert(error.message, "danger");

        tableBody.innerHTML =
            '<tr><td colspan="7" class="text-center text-danger py-4">Could not load records. Check that Spring Boot and the database are running.</td></tr>';
    }
}

// Get form data
function getFormData() {
    return {
        usn: document.getElementById("usn").value.trim(),
        studentName: nameInput.value.trim(),
        subject: document.getElementById("subject").value,
        marks: Number(document.getElementById("marks").value),
        examDate: document.getElementById("examDate").value
    };
}

// Validate form
function validateForm(data) {

    if (!/^[A-Za-z0-9]+$/.test(data.usn)) {
        throw new Error("USN must contain letters and numbers only.");
    }

    if (!/^[A-Za-z]+(?: [A-Za-z]+)*$/.test(data.studentName)) {
        throw new Error("Student name must contain letters and single spaces only.");
    }

    if (!SUBJECTS.includes(data.subject)) {
        throw new Error("Please select a subject from the dropdown.");
    }

    if (!Number.isInteger(data.marks) ||
        data.marks < 0 || data.marks > 100) {
        throw new Error("Marks must be a whole number between 0 and 100.");
    }

    if (!data.examDate) {
        throw new Error("Please select the exam date.");
    }
}

// Add or update student
form.addEventListener("submit", async function (event) {

    event.preventDefault();

    const data = getFormData();

    try {
        validateForm(data);

        const id = document.getElementById("markId").value;

        const method = id ? "PUT" : "POST";
        const url = id ? `${API_URL}/${id}` : API_URL;

        await request(url, {
            method: method,
            body: JSON.stringify(data)
        });

        showAlert(
            id
                ? "Student mark updated successfully."
                : "Student mark added successfully."
        );

        resetForm();
        await loadRecords();

    } catch (error) {
        showAlert(error.message, "danger");
    }
});

// Edit and Delete student records
tableBody.addEventListener("click", async function (event) {

    const button = event.target.closest("button");

    if (!button) return;

    const editId = button.dataset.edit;
    const deleteId = button.dataset.delete;

    // Edit student
    if (editId) {
        try {
            const mark = await request(`${API_URL}/${editId}`);

            document.getElementById("markId").value = mark.markId;
            document.getElementById("usn").value = mark.usn;
            nameInput.value = mark.studentName;
            document.getElementById("subject").value = mark.subject;
            document.getElementById("marks").value = mark.marks;
            document.getElementById("examDate").value = mark.examDate;

            document.getElementById("saveBtn").textContent =
                "Update Student Mark";

            document.getElementById("markForm").scrollIntoView({
                behavior: "smooth"
            });

        } catch (error) {
            showAlert(error.message, "danger");
        }
    }

    // Delete student
    if (deleteId && window.confirm(
        "Are you sure you want to delete this student mark?"
    )) {
        try {
            await request(`${API_URL}/${deleteId}`, {
                method: "DELETE"
            });

            showAlert("Student mark deleted successfully.");

            await loadRecords();

        } catch (error) {
            showAlert(error.message, "danger");
        }
    }
});

// Reset form
function resetForm() {

    form.reset();

    document.getElementById("markId").value = "";

    document.getElementById("saveBtn").textContent =
        "Save Student Mark";

    form.classList.remove("was-validated");
}

form.addEventListener("reset", function () {

    window.setTimeout(() => {
        document.getElementById("markId").value = "";

        document.getElementById("saveBtn").textContent =
            "Save Student Mark";
    }, 0);
});

// New student button
document.getElementById("newRecordBtn").addEventListener("click", () => {
    resetForm();
    form.scrollIntoView({ behavior: "smooth" });
});

// Reset button
document.getElementById("resetBtn").addEventListener("click", resetForm);

// Show all records
document.getElementById("showAllBtn").addEventListener("click", () => {
    loadRecords();
});

// Minimum marks report
document.getElementById("thresholdBtn").addEventListener("click", async () => {

    const value = document.getElementById("minMarks").value;

    if (value === "" || Number(value) < 0 || Number(value) > 100) {
        showAlert("Enter minimum marks between 0 and 100.", "warning");
        return;
    }

    const params = new URLSearchParams({ minMarks: value });

    await loadRecords(
        `${API_URL}/reports/threshold?${params}`,
        `Students with at least ${value} marks`
    );
});

// Subject report
document.getElementById("subjectBtn").addEventListener("click", async () => {

    const value = document.getElementById("reportSubject").value;

    if (!value) {
        showAlert("Please select a subject for the report.", "warning");
        return;
    }

    const params = new URLSearchParams({ subject: value });

    await loadRecords(
        `${API_URL}/reports/subject?${params}`,
        `${value} Subject Report`
    );
});

// Top scorers report
document.getElementById("topBtn").addEventListener("click", async () => {

    const value = document.getElementById("topLimit").value;

    if (!Number.isInteger(Number(value)) ||
        Number(value) < 1 || Number(value) > 100) {
        showAlert("Top scorers limit must be between 1 and 100.", "warning");
        return;
    }

    const params = new URLSearchParams({ limit: value });

    await loadRecords(
        `${API_URL}/reports/top?${params}`,
        `Top ${value} Scorers`
    );
});

// Load records when page opens
loadRecords();
