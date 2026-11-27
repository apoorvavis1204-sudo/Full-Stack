
const token = localStorage.getItem("token");

// Redirect to login if no token exists
if (!token) {
    window.location.href = "login.html";
}

let studentForm = document.getElementById("studentForm");
let table = document.getElementById("studentTable");

let editingRoll = null;
let allStudents = [];

// Common request headers
function getHeaders() {
    return {
        "Content-Type": "application/json",
        "Authorization": "Bearer " + token
    };
}

// Handle expired or invalid login
function checkLogin(response) {
    if (response.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "login.html";
        return false;
    }

    return true;
}

// Get students
async function getStudents() {
    try {
        let response = await fetch(
            "http://localhost:5000/students",
            { headers: getHeaders() }
        );

        if (!checkLogin(response)) return;

        if (!response.ok) {
            throw new Error("Unable to fetch students");
        }

        allStudents = await response.json();

        displayStudents(allStudents);

        document.getElementById("totalStudents").innerText =
            allStudents.length;

    } catch (error) {
        alert(error.message);
    }
}

// Display students
function displayStudents(students) {
    table.innerHTML = "";

    document.getElementById("emptyMessage").style.display =
        students.length === 0 ? "block" : "none";

    students.forEach(function(student) {
        let row = table.insertRow();

        row.insertCell(0).textContent = student.rollNumber;
        row.insertCell(1).textContent = student.name;
        row.insertCell(2).textContent = student.email;
        row.insertCell(3).textContent = student.course;

        let actionCell = row.insertCell(4);

        let editButton = document.createElement("button");
        editButton.innerText = "Edit";
        editButton.className = "edit-btn";

        editButton.onclick = function() {
            editStudent(student);
        };

        actionCell.appendChild(editButton);

        let deleteButton = document.createElement("button");
        deleteButton.innerText = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.onclick = function() {
            deleteStudent(student.rollNumber);
        };

        actionCell.appendChild(deleteButton);
    });
}

// Add or update student
studentForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    let newStudent = {
        rollNumber: document.getElementById("rollNumber").value.trim(),
        name: document.getElementById("studentName").value.trim(),
        email: document.getElementById("email").value.trim(),
        course: document.getElementById("course").value.trim()
    };

    try {
        let response;

        if (editingRoll !== null) {
            response = await fetch(
                "http://localhost:5000/students/" +
                encodeURIComponent(editingRoll),
                {
                    method: "PUT",
                    headers: getHeaders(),
                    body: JSON.stringify(newStudent)
                }
            );

        } else {
            let duplicate = allStudents.some(function(student) {
                return String(student.rollNumber) === newStudent.rollNumber;
            });

            if (duplicate) {
                alert("Roll number already exists!");
                return;
            }

            response = await fetch("http://localhost:5000/students", {
                method: "POST",
                headers: getHeaders(),
                body: JSON.stringify(newStudent)
            });
        }

        if (!checkLogin(response)) return;

        let result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        alert(result.message);

        resetForm();
        await getStudents();

    } catch (error) {
        alert(error.message);
    }
});

// Edit student
function editStudent(student) {
    editingRoll = student.rollNumber;

    document.getElementById("studentName").value = student.name;
    document.getElementById("rollNumber").value = student.rollNumber;
    document.getElementById("email").value = student.email;
    document.getElementById("course").value = student.course;

    document.getElementById("rollNumber").readOnly = true;

    document.getElementById("formTitle").innerText = "Update Student";
    document.getElementById("submitButton").innerText = "Update Student";
    document.getElementById("cancelButton").hidden = false;

    window.scrollTo(0, 0);
}

// Reset form
function resetForm() {
    studentForm.reset();
    editingRoll = null;

    document.getElementById("rollNumber").readOnly = false;
    document.getElementById("formTitle").innerText = "Add New Student";
    document.getElementById("submitButton").innerText = "Add Student";
    document.getElementById("cancelButton").hidden = true;
}

// Cancel edit
document.getElementById("cancelButton").addEventListener("click", function() {
    resetForm();
});

// Delete student
async function deleteStudent(rollNumber) {
    if (!confirm("Are you sure you want to delete this student?")) {
        return;
    }

    try {
        let response = await fetch(
            "http://localhost:5000/students/" +
            encodeURIComponent(rollNumber),
            {
                method: "DELETE",
                headers: getHeaders()
            }
        );

        if (!checkLogin(response)) return;

        let result = await response.json();

        if (!response.ok) {
            throw new Error(result.message);
        }

        alert(result.message);
        await getStudents();

    } catch (error) {
        alert(error.message);
    }
}

// Search student
document.getElementById("searchInput").addEventListener("input", function() {
    let searchValue = this.value.toLowerCase();

    let filteredStudents = allStudents.filter(function(student) {
        return (
            String(student.rollNumber).toLowerCase().includes(searchValue) ||
            student.name.toLowerCase().includes(searchValue)
        );
    });

    displayStudents(filteredStudents);
});

// Logout
document.getElementById("logoutButton").addEventListener("click", function() {
    localStorage.removeItem("token");
    window.location.href = "login.html";
});

// Load students
getStudents();
