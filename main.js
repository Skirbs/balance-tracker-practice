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
  loadTransactionHistory();
  updateStats();
});

// * Utilities * //
/* formatter */
const formatter = new Intl.NumberFormat("en-US", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

//* New Transaction Feature *//
/* Transaction variables */
let transactions = JSON.parse(localStorage.getItem("transactions-history")) || [];
const transactionCountSpan = document.querySelector("#transaction-count");

/* Save & Load History */
function saveTransactionHistory() {
  localStorage.setItem("transactions-history", JSON.stringify(transactions));
}

function loadTransactionHistory() {
  deleteTransactionUI();
  for (let i = 0; i < transactions.length; i++) {
    addTransactionUI(transactions[i], true);
  }

  transactionCountSpan.textContent = `${transactions.length} Transactions`;
}

/* Form */
const form = document.querySelector("#create-transaction-form");

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const formData = new FormData(e.target);
  const data = Object.fromEntries(formData.entries());

  const timeMadeDate = new Date();
  const timeMade = timeMadeDate.getTime();

  const timeTransactionDate = new Date(data["transaction-date"]);
  const timeTransaction = timeTransactionDate.getTime();

  const formattedData = {
    id: Math.random().toString(16).slice(2, -1),
    title: data["transaction-title"].trim(),
    amount: data["transaction-amount"],
    category: data["transaction-category"],
    type: data["transaction-type"],
    timeMade,
    timeTransaction,
  };

  transactions.unshift(formattedData);

  form.reset();
  setDateDefault();

  saveTransactionHistory();
  updateStats();
  clearActions();
  updateLogResults(true);
});

/* Update Ui */
const historyLogsHistory = document.querySelector("#transaction-history-logs");

function addTransactionUI(transaction, isFirst = false) {
  const transactionDate = new Date(transaction.timeTransaction);
  const formattedDate = transactionDate.toLocaleDateString("default", {year: "numeric", month: "long", day: "numeric"});

  const formattedBalanceChange = `${transaction.type == "income" ? "+" : "-"}$${formatter.format(transaction.amount)}`;

  historyLogsHistory.innerHTML += `
            <li class="log${isFirst ? " fadeIn" : ""}">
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
                <button class="delete-log" onclick="deleteLog('${transaction.id}')">
                  <i class="bi bi-trash"></i>
                  Delete
                </button>
              </div>
            </li>`;
}

function deleteTransactionUI() {
  historyLogsHistory.innerHTML = "";
}

// * Stats * //
/* Elements */
const currentBalanceStatsCounter = document.querySelector("#current-balance-stats .stats-count");
const totalIncomeStatsCounter = document.querySelector("#total-income-stats .stats-count");
const totalExpenseStatsCounter = document.querySelector("#total-expense-stats .stats-count");
const transactionCountStatsCounter = document.querySelector("#transaction-count-stats .stats-count");

/* Update Stats */
function updateStats() {
  /* Current Balance */
  const currentBalanceStats = transactions.reduce(
    (sum, curr) => sum + parseInt(curr.amount) * (curr.type == "income" ? 1 : -1),
    0,
  );

  if (currentBalanceStats < 0) {
    currentBalanceStatsCounter.textContent = "-$" + formatter.format(Math.abs(currentBalanceStats));
  } else {
    currentBalanceStatsCounter.textContent = "$" + formatter.format(currentBalanceStats);
  }

  /* Total Income */
  const totalIncomeStats = transactions.reduce(
    (sum, curr) => sum + parseInt(curr.amount) * (curr.type == "income" ? 1 : 0),
    0,
  );

  totalIncomeStatsCounter.textContent = "$" + formatter.format(totalIncomeStats);

  /* Total Expense */
  const totalExpenseStats = transactions.reduce(
    (sum, curr) => sum + parseInt(curr.amount) * (curr.type == "expense" ? 1 : 0),
    0,
  );

  totalExpenseStatsCounter.textContent = "$" + formatter.format(totalExpenseStats);

  /* Transaction Count */
  transactionCountStatsCounter.textContent = transactions.length;
}

// * Transaction Actions * //
/* Final Result */

function updateLogResults(formSubmit = false) {
  deleteTransactionUI();

  /* Search Functionality */
  const searchedTransaction = transactions.filter((transaction) =>
    transaction.title.toLowerCase().includes(searchInputElement.value.trim().toLowerCase()),
  );

  /* Category Filter Functionality */
  const categoryFilterValue = categoryFilterElement.value;
  let categoryFilteredTransaction = searchedTransaction;
  if (categoryFilterValue != "all") {
    categoryFilteredTransaction = searchedTransaction.filter(
      (transaction) => transaction.category === categoryFilterValue,
    );
  }

  /* Type Filter */
  const typeFilterValue = typeFilterElement.value;
  let typeFilteredTransaction = categoryFilteredTransaction;
  if (typeFilterValue != "all") {
    typeFilteredTransaction = categoryFilteredTransaction.filter((transaction) => transaction.type === typeFilterValue);
  }

  /* Sort By */
  const sortByValue = sortSelectElement.value;
  let finalResult = typeFilteredTransaction;

  switch (sortByValue) {
    case "newest-date":
      finalResult = finalResult.sort((a, b) => b.timeMade - a.timeMade);
      break;
    case "oldest-date":
      finalResult = finalResult.sort((a, b) => a.timeMade - b.timeMade);
      break;
    case "newest-transaction":
      finalResult = finalResult.sort((a, b) => b.timeTransaction - a.timeTransaction);
      break;
    case "oldest-transaction":
      finalResult = finalResult.sort((a, b) => a.timeTransaction - b.timeTransaction);
      break;
    case "newest-transaction":
      finalResult = finalResult.sort((a, b) => b.timeTransaction - a.timeTransaction);
      break;
    case "oldest-transaction":
      finalResult = finalResult.sort((a, b) => a.timeTransaction - b.timeTransaction);
      break;
    case "alphabetical-ascending":
      finalResult = finalResult.sort((a, b) => a.title.localeCompare(b.title));
      break;
    case "alphabetical-descending":
      finalResult = finalResult.sort((a, b) => b.title.localeCompare(a.title));
      break;
    case "cash-ascending":
      finalResult = finalResult.sort(
        (a, b) => b.amount * (b.type == "income" ? 1 : -1) - a.amount * (a.type == "income" ? 1 : -1),
      );
      break;
    case "cash-descending":
      finalResult = finalResult.sort(
        (a, b) => a.amount * (a.type == "income" ? 1 : -1) - b.amount * (b.type == "income" ? 1 : -1),
      );
      break;

    default:
      break;
  }

  typeFilteredTransaction.forEach((transaction, i) => {
    console.log(formSubmit);
    addTransactionUI(transaction, formSubmit && i == 0);
  });
  transactionCountSpan.textContent = `${typeFilteredTransaction.length} Transactions`;
}

/* Clear Input */
function clearActions() {
  searchInputElement.value = "";
  categoryFilterElement.value = "all";
  typeFilterElement.value = "all";
  sortSelectElement.value = "newest-date";
}

/* Search */
const searchInputElement = document.querySelector("#search-input");
searchInputElement.addEventListener("input", () => updateLogResults(false));

/* Category Filter */
const categoryFilterElement = document.querySelector("#filter-category");
categoryFilterElement.addEventListener("change", () => updateLogResults(false));

/* Category Filter */
const typeFilterElement = document.querySelector("#filter-type");
typeFilterElement.addEventListener("change", () => updateLogResults(false));

/* Sort */
const sortSelectElement = document.querySelector("#sort-by");
sortSelectElement.addEventListener("change", () => updateLogResults(false));

sortSelectElement.addEventListener("change", updateLogResults);

// * DELETE * //
function deleteLog(id) {
  transactions = transactions.filter((log) => log.id != id);
  updateLogResults();
  saveTransactionHistory();
  updateStats();
}
