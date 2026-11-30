/* =====================================================
   Faculty Finder - script.js
   Data is saved in the browser using localStorage.
   (For demonstration only, NOT secure for a real system.)

   Keys used in localStorage:
     "students" -> list of registered students
     "faculty"  -> list of registered faculty members
     "messages" -> list of all chat messages

   Key used in sessionStorage (belongs to one browser tab):
     "currentUser" -> the person who is logged in right now
   ===================================================== */

// Days used for the weekly availability
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// These variables remember who is selected on each dashboard
let selectedFacultyRegNo = null;   // used on the student dashboard
let selectedStudentRegNo = null;   // used on the faculty dashboard


/* =====================================================
   PART 1: HELPER FUNCTIONS (used by all pages)
   ===================================================== */

// Get a list from localStorage. If nothing is saved yet, return an empty list.
function getList(key) {
  const text = localStorage.getItem(key);
  if (text === null) {
    return [];
  }
  return JSON.parse(text);
}

// Save a list into localStorage.
function saveList(key, list) {
  localStorage.setItem(key, JSON.stringify(list));
}

// Compare two texts without worrying about capital or small letters.
function sameText(first, second) {
  return first.toLowerCase() === second.toLowerCase();
}

// Show a message on the page. isError = true shows red text, false shows green.
function showMessage(elementId, text, isError) {
  const element = document.getElementById(elementId);
  element.textContent = text;
  if (isError) {
    element.className = "message error";
  } else {
    element.className = "message success";
  }
}

// Get the current date and time as text.
function getTimeNow() {
  return new Date().toLocaleString();
}

// If a value is empty, show "Not set" instead.
function showOrNotSet(value) {
  if (value === undefined || value === "") {
    return "Not set";
  }
  return value;
}

// Find a student using the registration number. Returns null if not found.
function findStudent(regNo) {
  const students = getList("students");
  for (let i = 0; i < students.length; i++) {
    if (sameText(students[i].regNo, regNo)) {
      return students[i];
    }
  }
  return null;
}

// Find a faculty member using the registration number. Returns null if not found.
function findFaculty(regNo) {
  const facultyList = getList("faculty");
  for (let i = 0; i < facultyList.length; i++) {
    if (sameText(facultyList[i].regNo, regNo)) {
      return facultyList[i];
    }
  }
  return null;
}

// Get the person who is logged in (or null if nobody is logged in).
function getCurrentUser() {
  const text = sessionStorage.getItem("currentUser");
  if (text === null) {
    return null;
  }
  return JSON.parse(text);
}

// Make sure the right type of user is logged in.
// If not, send them back to the login page.
function checkAccess(role) {
  const user = getCurrentUser();
  if (user === null || user.role !== role) {
    alert("Please login first.");
    window.location.href = "index.html";
    return null;
  }
  return user;
}

// Logout: remove the current user and go to the login page.
function logout() {
  sessionStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

// Add a table cell with some text to a table row.
function addCell(row, text) {
  const cell = document.createElement("td");
  cell.textContent = text;
  row.appendChild(cell);
}

// Show all messages between one student and one faculty inside a chat box.
// viewerRole is "student" or "faculty" (the person who is looking at the chat).
function showChat(chatBoxId, studentRegNo, facultyRegNo, viewerRole) {
  const chatBox = document.getElementById(chatBoxId);
  chatBox.innerHTML = "";

  const messages = getList("messages");
  let count = 0;

  for (let i = 0; i < messages.length; i++) {
    const message = messages[i];

    // Show only the messages of this student and this faculty
    if (sameText(message.studentRegNo, studentRegNo) &&
        sameText(message.facultyRegNo, facultyRegNo)) {

      count++;

      // Decide the name shown above the message
      let label = "";
      if (message.sender === viewerRole) {
        label = "You";
      } else if (message.sender === "student") {
        label = message.studentName + " (" + message.studentRegNo + ")";
      } else {
        label = message.facultyName;
      }

      const messageDiv = document.createElement("div");
      messageDiv.className = "chat-message";
      if (message.sender === viewerRole) {
        messageDiv.className = "chat-message mine";
      }

      const labelDiv = document.createElement("div");
      labelDiv.className = "chat-label";
      labelDiv.textContent = label + " - " + message.time;

      const textDiv = document.createElement("div");
      textDiv.textContent = message.text;

      messageDiv.appendChild(labelDiv);
      messageDiv.appendChild(textDiv);
      chatBox.appendChild(messageDiv);
    }
  }

  if (count === 0) {
    chatBox.textContent = "No messages yet.";
  }

  // Scroll down to the newest message
  chatBox.scrollTop = chatBox.scrollHeight;
}


/* =====================================================
   PART 2: LOGIN PAGE (index.html)
   ===================================================== */

function setupLoginPage() {
  const studentSection = document.getElementById("student-login-section");
  const facultySection = document.getElementById("faculty-login-section");

  // Show the student login form
  document.getElementById("show-student-login").addEventListener("click", function () {
    studentSection.classList.remove("hidden");
    facultySection.classList.add("hidden");
  });

  // Show the faculty login form
  document.getElementById("show-faculty-login").addEventListener("click", function () {
    facultySection.classList.remove("hidden");
    studentSection.classList.add("hidden");
  });

  // When the student login form is submitted
  document.getElementById("student-login-form").addEventListener("submit", function (event) {
    event.preventDefault();   // stop the page from reloading
    loginUser("student");
  });

  // When the faculty login form is submitted
  document.getElementById("faculty-login-form").addEventListener("submit", function (event) {
    event.preventDefault();
    loginUser("faculty");
  });
}

// Check the registration number and password, then open the correct dashboard.
function loginUser(role) {
  let regNo = "";
  let password = "";
  let messageId = "";
  let userList = [];

  if (role === "student") {
    regNo = document.getElementById("student-login-regno").value.trim();
    password = document.getElementById("student-login-password").value;
    messageId = "student-login-message";
    userList = getList("students");
  } else {
    regNo = document.getElementById("faculty-login-regno").value.trim();
    password = document.getElementById("faculty-login-password").value;
    messageId = "faculty-login-message";
    userList = getList("faculty");
  }

  // Look for a user with the same registration number and password
  let foundUser = null;
  for (let i = 0; i < userList.length; i++) {
    if (sameText(userList[i].regNo, regNo) && userList[i].password === password) {
      foundUser = userList[i];
    }
  }

  if (foundUser === null) {
    showMessage(messageId, "Wrong registration number or password.", true);
    return;
  }

  // Remember who is logged in
  const currentUser = {
    role: role,
    regNo: foundUser.regNo,
    name: foundUser.name
  };
  sessionStorage.setItem("currentUser", JSON.stringify(currentUser));

  // Open the correct dashboard
  if (role === "student") {
    window.location.href = "student-dashboard.html";
  } else {
    window.location.href = "faculty-dashboard.html";
  }
}


/* =====================================================
   PART 3: REGISTRATION PAGES
   (student-register.html and faculty-register.html)
   ===================================================== */

function setupRegisterPage(role) {
  document.getElementById("register-form").addEventListener("submit", function (event) {
    event.preventDefault();
    registerUser(role);
  });
}

function registerUser(role) {
  const name = document.getElementById("register-name").value.trim();
  const regNo = document.getElementById("register-regno").value.trim();
  const email = document.getElementById("register-email").value.trim();
  const password = document.getElementById("register-password").value;
  const confirmPassword = document.getElementById("register-confirm").value;

  // Check the entered values
  if (name === "" || regNo === "" || email === "") {
    showMessage("register-message", "Please fill in all the fields.", true);
    return;
  }
  if (email.indexOf("@") === -1) {
    showMessage("register-message", "Please enter a valid email ID.", true);
    return;
  }
  if (password.length < 4) {
    showMessage("register-message", "Password must have at least 4 characters.", true);
    return;
  }
  if (password !== confirmPassword) {
    showMessage("register-message", "Password and Confirm Password do not match.", true);
    return;
  }

  // Students and faculty are saved in separate lists
  let listName = "students";
  if (role === "faculty") {
    listName = "faculty";
  }
  const userList = getList(listName);

  // Check that this registration number is not already used
  for (let i = 0; i < userList.length; i++) {
    if (sameText(userList[i].regNo, regNo)) {
      showMessage("register-message", "This registration number is already registered.", true);
      return;
    }
  }

  // Create the new user
  const newUser = {
    name: name,
    regNo: regNo,
    email: email,
    password: password
  };

  // Faculty members get extra fields that they fill in later
  if (role === "faculty") {
    newUser.department = "";
    newUser.cabin = "";
    newUser.location = "";
    newUser.status = "Not Available";
    newUser.timeSlots = "";
    newUser.weekly = {};
    for (let i = 0; i < DAYS.length; i++) {
      newUser.weekly[DAYS[i]] = "";
    }
  }

  userList.push(newUser);
  saveList(listName, userList);

  alert("Registration successful! Please login now.");
  window.location.href = "index.html";
}


/* =====================================================
   PART 4: STUDENT DASHBOARD (student-dashboard.html)
   ===================================================== */

function setupStudentDashboard() {
  const student = checkAccess("student");
  if (student === null) {
    return;   // not allowed, stop here
  }

  document.getElementById("welcome-text").textContent =
    "Welcome, " + student.name + " (" + student.regNo + ")";

  document.getElementById("logout-button").addEventListener("click", logout);

  // Search buttons
  document.getElementById("search-button").addEventListener("click", searchFaculty);
  document.getElementById("show-all-button").addEventListener("click", function () {
    document.getElementById("search-text").value = "";
    searchFaculty();
  });

  // Show the text box only when "Other" is selected
  document.getElementById("question-select").addEventListener("change", function () {
    const customBox = document.getElementById("custom-question-box");
    if (this.value === "Other") {
      customBox.classList.remove("hidden");
    } else {
      customBox.classList.add("hidden");
    }
  });

  // Send buttons
  document.getElementById("send-question-button").addEventListener("click", sendQuestion);
  document.getElementById("send-message-button").addEventListener("click", sendStudentMessage);

  // When another browser tab changes the data, refresh this page's data
  window.addEventListener("storage", function () {
    searchFaculty();
    showFacultyInfo();
    showStudentChat();
  });

  // Show all faculty when the page opens
  searchFaculty();
}

// Search faculty by name, department or registration number
function searchFaculty() {
  const searchType = document.getElementById("search-type").value;
  const searchText = document.getElementById("search-text").value.trim().toLowerCase();
  const allFaculty = getList("faculty");
  const results = [];

  for (let i = 0; i < allFaculty.length; i++) {
    const faculty = allFaculty[i];

    // Decide which detail to check
    let detailToCheck = "";
    if (searchType === "name") {
      detailToCheck = faculty.name;
    } else if (searchType === "department") {
      detailToCheck = faculty.department;
    } else {
      detailToCheck = faculty.regNo;
    }

    // If the detail contains the typed text, it is a match
    if (detailToCheck.toLowerCase().indexOf(searchText) !== -1) {
      results.push(faculty);
    }
  }

  showFacultyResults(results);
}

// Show the list of matching faculty in the table
function showFacultyResults(results) {
  const tableBody = document.getElementById("faculty-results");
  tableBody.innerHTML = "";

  if (results.length === 0) {
    showMessage("search-message", "No faculty found.", true);
    return;
  }
  showMessage("search-message", results.length + " faculty member(s) found.", false);

  for (let i = 0; i < results.length; i++) {
    addFacultyRow(tableBody, results[i]);
  }
}

// Add one faculty row (with a View button) to the results table
function addFacultyRow(tableBody, faculty) {
  const row = document.createElement("tr");

  addCell(row, faculty.name);
  addCell(row, faculty.regNo);
  addCell(row, showOrNotSet(faculty.department));
  addCell(row, faculty.status);

  const actionCell = document.createElement("td");
  const viewButton = document.createElement("button");
  viewButton.textContent = "View / Chat";
  viewButton.addEventListener("click", function () {
    selectFaculty(faculty.regNo);
  });
  actionCell.appendChild(viewButton);
  row.appendChild(actionCell);

  tableBody.appendChild(row);
}

// Called when the student clicks "View / Chat" for a faculty member
function selectFaculty(regNo) {
  selectedFacultyRegNo = regNo;

  document.getElementById("faculty-info-section").classList.remove("hidden");
  document.getElementById("chat-section").classList.remove("hidden");

  showFacultyInfo();
  showStudentChat();

  // Move the page down to the information section
  document.getElementById("faculty-info-section").scrollIntoView();
}

// Show the details of the selected faculty
function showFacultyInfo() {
  if (selectedFacultyRegNo === null) {
    return;
  }

  const faculty = findFaculty(selectedFacultyRegNo);
  if (faculty === null) {
    return;
  }

  document.getElementById("info-name").textContent = faculty.name;
  document.getElementById("info-department").textContent = showOrNotSet(faculty.department);
  document.getElementById("info-cabin").textContent = showOrNotSet(faculty.cabin);
  document.getElementById("info-location").textContent = showOrNotSet(faculty.location);
  document.getElementById("info-status").textContent = faculty.status;
  document.getElementById("info-slots").textContent = showOrNotSet(faculty.timeSlots);
  document.getElementById("chat-faculty-name").textContent = faculty.name + " (" + faculty.regNo + ")";

  // Weekly availability table
  const weeklyBody = document.getElementById("info-weekly");
  weeklyBody.innerHTML = "";
  for (let i = 0; i < DAYS.length; i++) {
    const row = document.createElement("tr");
    addCell(row, DAYS[i]);
    let dayTime = "";
    if (faculty.weekly !== undefined) {
      dayTime = faculty.weekly[DAYS[i]];
    }
    addCell(row, showOrNotSet(dayTime));
    weeklyBody.appendChild(row);
  }
}

// Show the chat between the logged-in student and the selected faculty
function showStudentChat() {
  if (selectedFacultyRegNo === null) {
    return;
  }
  const student = getCurrentUser();
  showChat("student-chat-box", student.regNo, selectedFacultyRegNo, "student");
}

// Send the question chosen from the dropdown list
function sendQuestion() {
  const selectedQuestion = document.getElementById("question-select").value;

  if (selectedQuestion === "") {
    alert("Please select a question first.");
    return;
  }

  let questionText = selectedQuestion;
  if (selectedQuestion === "Other") {
    questionText = document.getElementById("custom-question").value.trim();
    if (questionText === "") {
      alert("Please type your question.");
      return;
    }
  }

  const wasSent = saveStudentMessage(questionText);
  if (wasSent) {
    document.getElementById("question-select").value = "";
    document.getElementById("custom-question").value = "";
    document.getElementById("custom-question-box").classList.add("hidden");
  }
}

// Send the message typed in the text box
function sendStudentMessage() {
  const messageText = document.getElementById("student-message-text").value.trim();

  if (messageText === "") {
    alert("Please type a message.");
    return;
  }

  const wasSent = saveStudentMessage(messageText);
  if (wasSent) {
    document.getElementById("student-message-text").value = "";
  }
}

// Save a student's message in localStorage. Returns true if it was saved.
function saveStudentMessage(text) {
  if (selectedFacultyRegNo === null) {
    alert("Please select a faculty member first.");
    return false;
  }

  const student = getCurrentUser();
  const faculty = findFaculty(selectedFacultyRegNo);

  const newMessage = {
    studentRegNo: student.regNo,
    studentName: student.name,
    facultyRegNo: faculty.regNo,
    facultyName: faculty.name,
    sender: "student",
    text: text,
    time: getTimeNow()
  };

  const messages = getList("messages");
  messages.push(newMessage);
  saveList("messages", messages);

  showStudentChat();
  return true;
}


/* =====================================================
   PART 5: FACULTY DASHBOARD (faculty-dashboard.html)
   ===================================================== */

function setupFacultyDashboard() {
  const user = checkAccess("faculty");
  if (user === null) {
    return;   // not allowed, stop here
  }

  document.getElementById("welcome-text").textContent =
    "Welcome, " + user.name + " (" + user.regNo + ")";

  document.getElementById("logout-button").addEventListener("click", logout);

  // Fill the forms with the saved details
  fillFacultyForms();

  // Save buttons
  document.getElementById("availability-form").addEventListener("submit", function (event) {
    event.preventDefault();
    saveAvailability();
  });
  document.getElementById("location-form").addEventListener("submit", function (event) {
    event.preventDefault();
    saveLocation();
  });

  // Reply button
  document.getElementById("send-reply-button").addEventListener("click", sendReply);

  // When another browser tab changes the data, refresh the messages
  window.addEventListener("storage", function () {
    showStudentList();
    showFacultyChat();
  });

  showStudentList();
}

// Put the saved faculty details into the form fields
function fillFacultyForms() {
  const user = getCurrentUser();
  const faculty = findFaculty(user.regNo);

  document.getElementById("status-select").value = faculty.status;
  document.getElementById("time-slots").value = faculty.timeSlots;

  for (let i = 0; i < DAYS.length; i++) {
    document.getElementById("day-" + DAYS[i]).value = faculty.weekly[DAYS[i]];
  }

  document.getElementById("location-input").value = faculty.location;
  document.getElementById("cabin-input").value = faculty.cabin;
  document.getElementById("department-input").value = faculty.department;
}

// Save the availability, time slots and weekly availability
function saveAvailability() {
  const user = getCurrentUser();
  const facultyList = getList("faculty");

  for (let i = 0; i < facultyList.length; i++) {
    if (sameText(facultyList[i].regNo, user.regNo)) {
      facultyList[i].status = document.getElementById("status-select").value;
      facultyList[i].timeSlots = document.getElementById("time-slots").value.trim();

      for (let j = 0; j < DAYS.length; j++) {
        const dayText = document.getElementById("day-" + DAYS[j]).value.trim();
        facultyList[i].weekly[DAYS[j]] = dayText;
      }
    }
  }

  saveList("faculty", facultyList);
  showMessage("availability-message", "Availability saved successfully.", false);
}

// Save the location, cabin number and department
function saveLocation() {
  const user = getCurrentUser();
  const facultyList = getList("faculty");

  for (let i = 0; i < facultyList.length; i++) {
    if (sameText(facultyList[i].regNo, user.regNo)) {
      facultyList[i].location = document.getElementById("location-input").value.trim();
      facultyList[i].cabin = document.getElementById("cabin-input").value.trim();
      facultyList[i].department = document.getElementById("department-input").value.trim();
    }
  }

  saveList("faculty", facultyList);
  showMessage("location-message", "Location and details saved successfully.", false);
}

// Show the list of students who have sent messages to this faculty
function showStudentList() {
  const user = getCurrentUser();
  const messages = getList("messages");
  const tableBody = document.getElementById("student-list");
  tableBody.innerHTML = "";

  // Build a list with one entry for each student
  const students = [];
  let totalStudentMessages = 0;

  for (let i = 0; i < messages.length; i++) {
    const message = messages[i];

    if (sameText(message.facultyRegNo, user.regNo)) {

      // Check whether this student is already in our list
      let studentEntry = null;
      for (let j = 0; j < students.length; j++) {
        if (sameText(students[j].regNo, message.studentRegNo)) {
          studentEntry = students[j];
        }
      }

      // If not, add the student
      if (studentEntry === null) {
        studentEntry = { name: message.studentName, regNo: message.studentRegNo, lastText: "", lastSender: "" };
        students.push(studentEntry);
      }

      // The last message found in the list is the newest one
      studentEntry.lastText = message.text;
      studentEntry.lastSender = message.sender;

      if (message.sender === "student") {
        totalStudentMessages++;
      }
    }
  }

  // Notification text
  const notificationText = document.getElementById("notification-text");
  if (students.length === 0) {
    notificationText.textContent = "No messages from students yet.";
  } else {
    notificationText.textContent = "You have received " + totalStudentMessages +
      " message(s) from " + students.length + " student(s).";
  }

  // Add one row for each student
  for (let i = 0; i < students.length; i++) {
    addStudentRow(tableBody, students[i]);
  }
}

// Add one student row (with an Open Chat button) to the table
function addStudentRow(tableBody, student) {
  const row = document.createElement("tr");

  addCell(row, student.name);
  addCell(row, student.regNo);
  addCell(row, student.lastText);

  if (student.lastSender === "student") {
    addCell(row, "Waiting for your reply");
  } else {
    addCell(row, "Replied");
  }

  const actionCell = document.createElement("td");
  const openButton = document.createElement("button");
  openButton.textContent = "Open Chat";
  openButton.addEventListener("click", function () {
    selectedStudentRegNo = student.regNo;
    document.getElementById("chat-student-name").textContent = student.name + " (" + student.regNo + ")";
    document.getElementById("faculty-chat-section").classList.remove("hidden");
    showFacultyChat();
    document.getElementById("faculty-chat-section").scrollIntoView();
  });
  actionCell.appendChild(openButton);
  row.appendChild(actionCell);

  tableBody.appendChild(row);
}

// Show the chat between this faculty and the selected student
function showFacultyChat() {
  if (selectedStudentRegNo === null) {
    return;
  }
  const user = getCurrentUser();
  showChat("faculty-chat-box", selectedStudentRegNo, user.regNo, "faculty");
}

// Send a reply to the selected student
function sendReply() {
  if (selectedStudentRegNo === null) {
    alert("Please open a student's chat first.");
    return;
  }

  const replyText = document.getElementById("reply-text").value.trim();
  if (replyText === "") {
    alert("Please type a reply.");
    return;
  }

  const user = getCurrentUser();
  const student = findStudent(selectedStudentRegNo);

  const newMessage = {
    studentRegNo: student.regNo,
    studentName: student.name,
    facultyRegNo: user.regNo,
    facultyName: user.name,
    sender: "faculty",
    text: replyText,
    time: getTimeNow()
  };

  const messages = getList("messages");
  messages.push(newMessage);
  saveList("messages", messages);

  document.getElementById("reply-text").value = "";
  showFacultyChat();
  showStudentList();
}


/* =====================================================
   PART 6: START THE CORRECT PAGE
   Each HTML page has a different id on its <body> tag.
   We check that id and run the matching setup function.
   ===================================================== */

const pageId = document.body.id;

if (pageId === "login-page") {
  setupLoginPage();
} else if (pageId === "student-register-page") {
  setupRegisterPage("student");
} else if (pageId === "faculty-register-page") {
  setupRegisterPage("faculty");
} else if (pageId === "student-dashboard-page") {
  setupStudentDashboard();
} else if (pageId === "faculty-dashboard-page") {
  setupFacultyDashboard();
}