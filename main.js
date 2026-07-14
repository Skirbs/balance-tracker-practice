/* New Transaction Feature */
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

  console.log(formattedData);
});
