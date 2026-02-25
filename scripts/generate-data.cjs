const fs = require("fs");
const path = require("path");

const merchants = [
  "TechCorp",
  "Amazon",
  "Flipkart",
  "Swiggy",
  "Zomato",
  "Apple",
  "Microsoft",
  "Google",
  "Tesla",
  "Meta",
  "Netflix",
  "Paytm",
  "PhonePe"
];

const categories = [
  "Shopping",
  "Food",
  "Travel",
  "Bills",
  "Entertainment",
  "Investment",
  "Health"
];

const statuses = ["Completed", "Pending", "Failed"];

function randomFrom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function generateTransaction(id) {
  return {
    id: id,
    date: new Date(
      Date.now() - Math.floor(Math.random() * 10000000000)
    ).toISOString(),
    merchant: randomFrom(merchants),
    category: randomFrom(categories),
    amount: (Math.random() * 10000).toFixed(2),
    status: randomFrom(statuses),
    description: "Payment transaction " + id
  };
}

const TOTAL = 1000000; // 1 million

console.log("Generating 1,000,000 records...");

const data = [];

for (let i = 1; i <= TOTAL; i++) {
  data.push(generateTransaction(i));

  if (i % 100000 === 0) {
    console.log(`${i} records generated...`);
  }
}

const outputPath = path.join(__dirname, "../public/transactions.json");

fs.writeFileSync(outputPath, JSON.stringify(data));

console.log("✅ transactions.json generated successfully!");