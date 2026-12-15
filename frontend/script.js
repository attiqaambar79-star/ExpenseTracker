
// ==================================
// EXPENSE TRACKER - JAVASCRIPT
// LAVENDER DREAM THEME
// ==================================

// Variables
let transactions = JSON.parse(
    localStorage.getItem("transactions")
) || [];

let monthlyBudget = Number(
    localStorage.getItem("monthlyBudget")
) || 0;

let editingId = null;
let expenseChart = null;

// Current Date
document.getElementById("currentDate").textContent =
    new Date().toLocaleDateString("en-PK", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

document.getElementById("date").value =
    new Date().toISOString().split("T")[0];

// Save Data
function saveData() {
    localStorage.setItem(
        "transactions",
        JSON.stringify(transactions)
    );

    localStorage.setItem(
        "monthlyBudget",
        monthlyBudget
    );
}

// Currency Format
function formatMoney(amount) {
    return "Rs. " + amount.toLocaleString("en-PK");
}

// Add & Update Transaction
document.getElementById("transactionForm")
.addEventListener("submit", function(e) {

    e.preventDefault();

    const type = document.querySelector(
        'input[name="type"]:checked'
    ).value;

    const category =
        document.getElementById("category").value;

    const amount =
        Number(document.getElementById("amount").value);

    const description =
        document.getElementById("description").value.trim();

    const date =
        document.getElementById("date").value;

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid amount!");
        return;
    }

    if (!date) {
        alert("Please select a date!");
        return;
    }

    if (editingId !== null) {

        transactions = transactions.map(t =>
            t.id === editingId
                ? {
                    ...t,
                    type,
                    category,
                    amount,
                    description,
                    date
                }
                : t
        );

        alert("Transaction updated successfully!");

        editingId = null;

    } else {

        const transaction = {
            id: Date.now(),
            type,
            category,
            amount,
            description,
            date
        };

        transactions.unshift(transaction);

        alert("Transaction added successfully!");
    }

    saveData();
    updateDashboard();

    this.reset();

    document.querySelector(
        'input[name="type"][value="expense"]'
    ).checked = true;

    document.getElementById("date").value =
        new Date().toISOString().split("T")[0];

    document.querySelector(".submit-btn").textContent =
        "Add Transaction";
});

// Edit Transaction
function editTransaction(id) {

    const transaction = transactions.find(
        t => t.id === id
    );

    if (!transaction) return;

    editingId = id;

    document.querySelector(
        `input[name="type"][value="${transaction.type}"]`
    ).checked = true;

    document.getElementById("category").value =
        transaction.category;

    document.getElementById("amount").value =
        transaction.amount;

    document.getElementById("description").value =
        transaction.description || "";

    document.getElementById("date").value =
        transaction.date;

    document.querySelector(".submit-btn").textContent =
        "Update Transaction";

    document.getElementById("add-section")
        .scrollIntoView({ behavior: "smooth" });
}

// Delete Transaction
function deleteTransaction(id) {

    if (!confirm("Are you sure you want to delete this transaction?")) {
        return;
    }

    transactions = transactions.filter(
        t => t.id !== id
    );

    saveData();
    updateDashboard();

    if (editingId === id) {
        editingId = null;

        document.getElementById("transactionForm").reset();

        document.querySelector(".submit-btn").textContent =
            "Add Transaction";
    }
}

// Set Budget
function setBudget() {

    const value = prompt(
        "Enter your monthly budget (PKR):",
        monthlyBudget || ""
    );

    if (value === null || value.trim() === "") return;

    const amount = Number(value);

    if (!Number.isFinite(amount) || amount <= 0) {
        alert("Please enter a valid budget!");
        return;
    }

    monthlyBudget = amount;

    saveData();
    updateDashboard();

    alert("Budget updated successfully!");
}

// Escape HTML
function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[char]));
}

// Render Transactions
function renderTransactions() {

    const list =
        document.getElementById("transactionList");

    if (transactions.length === 0) {

        list.innerHTML = `
            <p class="empty-message">
                No transactions yet. Add your first transaction! 💜
            </p>
        `;

        return;
    }

    list.innerHTML = transactions.map(t => `

        <div class="transaction-item">

            <div class="transaction-details">
                <h4>
                    ${escapeHTML(t.category)}
                    ${t.description
                        ? " - " + escapeHTML(t.description)
                        : ""}
                </h4>

                <p>${escapeHTML(t.date)}</p>
            </div>

            <div class="transaction-right">

                <span class="transaction-amount ${
                    t.type === "income"
                        ? "positive"
                        : "negative"
                }">

                    ${t.type === "income" ? "+" : "-"}
                    ${formatMoney(t.amount)}

                </span>

                <button type="button"
                    class="edit-btn"
                    onclick="editTransaction(${t.id})">
                    ✏️
                </button>

                <button type="button"
                    class="delete-btn"
                    onclick="deleteTransaction(${t.id})">
                    🗑️
                </button>

            </div>

        </div>

    `).join("");
}

// Update Expense Chart
function updateChart() {

    const expenses = transactions.filter(
        t => t.type === "expense"
    );

    const categories = {};

    expenses.forEach(t => {
        categories[t.category] =
            (categories[t.category] || 0) + t.amount;
    });

    const labels = Object.keys(categories);
    const data = Object.values(categories);

    if (expenseChart) {
        expenseChart.destroy();
    }

    const canvas = document.getElementById("expenseChart");

    if (typeof Chart === "undefined") {
        console.error("Chart.js library not loaded!");
        return;
    }

    expenseChart = new Chart(canvas, {

        type: "doughnut",

        data: {
            labels: labels,

            datasets: [{
                data: data,

                backgroundColor: [
                    "#B18AE2",
                    "#F4A6C1",
                    "#FFC76D",
                    "#72CDA8",
                    "#83B9F5",
                    "#C9B5E8",
                    "#F2A98B",
                    "#A3D5D1"
                ],

                borderWidth: 3,
                borderColor: "#ffffff"
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            cutout: "65%",

            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}

// Update Dashboard
function updateDashboard() {

    const totalIncome = transactions
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = transactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + t.amount, 0);

    const balance = totalIncome - totalExpense;

    document.getElementById("balance").textContent =
        formatMoney(balance);

    document.getElementById("income").textContent =
        formatMoney(totalIncome);

    document.getElementById("expense").textContent =
        formatMoney(totalExpense);

    document.getElementById("budgetAmount").textContent =
        formatMoney(monthlyBudget);

    const percent = monthlyBudget > 0
        ? (totalExpense / monthlyBudget) * 100
        : 0;

    document.getElementById("budgetProgress").style.width =
        Math.min(percent, 100) + "%";

    document.getElementById("budgetPercent").textContent =
        Math.round(percent) + "% used";

    renderTransactions();
    updateChart();
}

// Initial Dashboard
updateDashboard();
