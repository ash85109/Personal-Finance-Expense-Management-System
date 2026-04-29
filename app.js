const express = require("express");

const app = express();
app.use(express.urlencoded({ extended: true }));

const mongoose = require("mongoose");
require("dotenv").config();

const User = require("./models/User");
const Expense = require("./models/Expense");

app.set("view engine", "ejs");

app.use(express.static("public"));
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected"))
.catch((err) => console.log(err));

app.get("/", (req, res) => {
  res.render("index");
});

app.get("/login", (req, res) => {
  res.render("login");
});

app.get("/register", (req, res) => {
  res.render("register");
});
app.get("/logout", (req, res) => {
  res.redirect("/");
});

app.post("/register", async (req, res) => {

  const { name, email, password } = req.body;

  const newUser = new User({
    name,
    email,
    password
  });

  await newUser.save();

  res.send("User Registered Successfully");

});

app.post("/login", async (req, res) => {

  const { email, password } = req.body;

  const user = await User.findOne({ email, password });

  if(user){
    res.redirect("/dashboard");
  }
  else{
    res.send("Invalid Email or Password");
  }

});

app.get("/dashboard", async (req, res) => {

  const expenses = await Expense.find();

  let totalExpense = 0;
  let food = 0;
  let travel = 0;
  let shopping = 0;
  let bills = 0;

  expenses.forEach(expense => {

  totalExpense += expense.amount;

  if(expense.category === "Food"){
    food += expense.amount;
  }

  if(expense.category === "Travel"){
    travel += expense.amount;
  }

  if(expense.category === "Shopping"){
    shopping += expense.amount;
  }

  if(expense.category === "Bills"){
    bills += expense.amount;
  }

  });

  const totalBalance = 50000 - totalExpense;

  res.render("dashboard", {
  expenses,
  totalExpense,
  totalBalance,
  food,
  travel,
  shopping,
  bills
});

});

app.get("/add-expense", (req, res) => {
  res.render("addExpense");
});

app.post("/add-expense", async (req, res) => {

  const { title, amount, category, date } = req.body;

  const newExpense = new Expense({
    title,
    amount,
    category,
    date
  });

  await newExpense.save();

  res.redirect("/dashboard");

});

app.get("/delete/:id", async (req, res) => {

  await Expense.findByIdAndDelete(req.params.id);

  res.redirect("/dashboard");

});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
