// * Set Defaults After Loading * //
window.addEventListener("DOMContentLoaded", () => {
  const today = new Date();

  // Format to YYYY-MM-DD using local time
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
  const dd = String(today.getDate()).padStart(2, "0");

  const formattedToday = `${yyyy}-${mm}-${dd}`;

  // Assign the value to the input element
  document.getElementById("new-transaction-date").value = formattedToday;
});

//* New Transaction Feature *//
const form = document.querySelector("#create-transaction-form");

console.log(form);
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
});
