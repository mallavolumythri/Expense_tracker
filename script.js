let currentUser = localStorage.getItem("currentUser");
let expenses = [];
let budget = 0;
let chart;

/* Dark mode remember */
if (localStorage.getItem("dark") === "true")
    document.body.classList.add("dark");

/* Auto login */
if (currentUser) showApp();

/* LOGIN */
function login() {
    const username = document.getElementById("username").value;
    const password = document.getElementById("password").value;

    if (!username || !password) return alert("Enter email and password");

    // For demo, we store the password locally in localStorage
    // First-time login: save password
    let storedPassword = localStorage.getItem(username+"_password");

    if (!storedPassword) {
        // Save password for first time
        localStorage.setItem(username+"_password", password);
        storedPassword = password;
        alert("Account created successfully!");
    }

    // Check password
    if (password !== storedPassword) {
        return alert("Incorrect password");
    }

    localStorage.setItem("currentUser", username);
    currentUser = username;
    showApp();
}

/* LOGOUT */
function logout() {
    localStorage.removeItem("currentUser");
    location.reload();
}

/* SHOW APP */
function showApp() {
    document.getElementById("loginPage").classList.add("hidden");
    document.getElementById("appPage").classList.remove("hidden");

    document.getElementById("welcome").innerText =
        `Welcome, ${currentUser}`;

    expenses = JSON.parse(localStorage.getItem(currentUser+"_expenses")) || [];
    budget = localStorage.getItem(currentUser+"_budget") || 0;

    updateUI();
}

/* DARK MODE */
function toggleDark() {
    document.body.classList.toggle("dark");
    localStorage.setItem(
        "dark",
        document.body.classList.contains("dark")
    );
}

/* BUDGET */
function setBudget() {
    budget = document.getElementById("budget").value;
    localStorage.setItem(currentUser+"_budget", budget);
    updateUI();
}

/* ADD EXPENSE */
function addExpense() {
    const amount = document.getElementById("amount").value;
    const category = document.getElementById("category").value;

    if (!amount) return alert("Enter an amount");

    const date = new Date().toISOString();

    // Auto-generate title as category + expense
    const title = `${category} expense`;

    expenses.push({
        title,
        amount: Number(amount),
        category,
        date
    });

    localStorage.setItem(
        currentUser+"_expenses",
        JSON.stringify(expenses)
    );

    updateUI();
    document.getElementById("amount").value = ""; // Clear input
}

/* DELETE */
function deleteExpense(i) {
    expenses.splice(i, 1);
    localStorage.setItem(
        currentUser+"_expenses",
        JSON.stringify(expenses)
    );
    updateUI();
}

/* UPDATE UI */
function updateUI() {
    const list = document.getElementById("expenseList");
    const totalEl = document.getElementById("total");
    const budgetInfo = document.getElementById("budgetInfo");
    const progressBar = document.getElementById("progressBar");

    list.innerHTML = "";
    let total = 0;
    let categories = {};

    expenses.forEach((e, i) => {
        total += e.amount;
        categories[e.category] =
            (categories[e.category] || 0) + e.amount;

        const d = new Date(e.date).toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });

        const li = document.createElement("li");
        li.innerHTML = `
            <span>
                ${e.title} - ₹${e.amount}
                <span class="tag ${e.category}">
                    ${e.category}
                </span>
                <br><small>${d}</small>
            </span>
            <button onclick="deleteExpense(${i})">X</button>
        `;
        list.appendChild(li);
    });

    totalEl.innerText = total;

    if (budget > 0) {
        const remaining = budget - total;
        budgetInfo.innerText =
            `Budget: ₹${budget} | Remaining: ₹${remaining}`;

        let percent = (total / budget) * 100;
        progressBar.style.width =
            Math.min(percent, 100) + "%";

        progressBar.style.background =
            percent > 90 ? "red" :
            percent > 70 ? "orange" : "#4caf50";
    }

    calculateLastMonth();
    drawChart(categories);
}

/* LAST MONTH TOTAL */
function calculateLastMonth() {
    const now = new Date();
    let lastMonth = now.getMonth() - 1;
    let year = now.getFullYear();

    if (lastMonth < 0) {
        lastMonth = 11;
        year--;
    }

    let total = 0;

    expenses.forEach(e => {
        const d = new Date(e.date);
        if (d.getMonth() === lastMonth &&
            d.getFullYear() === year) {
            total += e.amount;
        }
    });

    document.getElementById("lastMonthTotal").innerText = total;
}

/* CHART */
function drawChart(data) {
    if (chart) chart.destroy();

    chart = new Chart(
        document.getElementById("expenseChart"),
        {
            type: "pie",
            data: {
                labels: Object.keys(data),
                datasets: [{
                    data: Object.values(data),
                    backgroundColor: [
                        "#ff6384",
                        "#36a2eb",
                        "#ffce56",
                        "#4caf50",
                        "#9c27b0",
                        "#ff9800",
                        "#00bcd4",
                        "#795548",
                        "#607d8b"
                    ]
                }]
            }
        }
    );
}

/* EXPORT CSV */
function exportCSV() {
    let csv = "Title,Amount,Category,Date\n";
    expenses.forEach(e => {
        csv += `${e.title},${e.amount},${e.category},${e.date}\n`;
    });

    const blob = new Blob([csv], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "expenses.csv";
    link.click();
}

