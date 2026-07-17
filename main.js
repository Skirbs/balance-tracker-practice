// * Set Defaults After Loading * //
function setDateDefault() {
  const today = new Date();

  // Format to YYYY-MM-DD using local time
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
  const dd = String(today.getDate()).padStart(2, "0");

  const formattedToday = `${yyyy}-${mm}-${dd}`;

  // Assign the value to the input element
  document.getElementById("new-transaction-date").value = formattedToday;
}

window.addEventListener("DOMContentLoaded", () => {
  setDateDefault();
  loadTransactionHisory();
});

//* New Transaction Feature *//
/* Transaction variables */
const transactions = JSON.parse(localStorage.getItem("transactions-history")) || [];
const transactionCountSpan = document.querySelector("#transaction-count");

/* Save & Load */
function saveTransactionHistory() {
  localStorage.setItem("transactions-history", JSON.stringify(transactions));
}

function loadTransactionHisory() {
  for (let i = 0; i < transactions.length; i++) {
    addTransactionUI(transactions[i]);
  }

  transactionCountSpan.textContent = `${transactions.length} Transactions`;
}

/* Form */
const form = document.querySelector("#create-transaction-form");

form.addEventListener("submit", (e) => {
  e.preventDefault();

  const formData = new FormData(e.target);

  const data = Object.fromEntries(formData.entries());
  const formattedData = {
    id: Math.random().toString(16).slice(2, -1),
    title: data["transaction-title"],
    amount: data["transaction-amount"],
    category: data["transaction-category"],
    date: data["transaction-date"],
    type: data["transaction-type"],
  };

  transactions.push(formattedData);
  saveTransactionHistory();

  form.reset();

  addTransactionUI(formattedData);
  transactionCountSpan.textContent = `${transactions.length} Transactions`;
  setDateDefault();
});

/* Update Ui */
const historyLogsHistory = document.querySelector("#transaction-history-logs");
const formatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

function addTransactionUI(transaction) {
  const transactionDate = new Date(transaction.date);
  const formattedDate = transactionDate.toLocaleDateString("default", {year: "numeric", month: "long", day: "numeric"});

  const formattedBalanceChange = `${transaction.type == "income" ? "+" : "-"}$${formatter.format(transaction.amount)}`;

  historyLogsHistory.innerHTML += `
            <li class="log">
              <i class="bi bi-graph-${transaction.type == "income" ? "up" : "down"}" style="background-color: var(--${transaction.type == "income" ? "green" : "red"}-light); color: var(--${transaction.type == "income" ? "green" : "red"})"></i>
              <div class="info">
                <div class="text-info">
                  <h3>${transaction.title}</h3>
                  <h4>${transaction.category}</h4>
                  <span class="date">${formattedDate}</span>
                </div>
                <div class="balance-change-info" style="color: var(--${transaction.type == "income" ? "green" : "red"})">${formattedBalanceChange}</div>
              </div>
              <div class="button-div">
                <button class="delete-log">
                  <i class="bi bi-trash"></i>
                  Delete
                </button>
              </div>
            </li>`;
}
