import { useEffect, useState } from "react";
import "./App.css";
import { supabase } from "./supabaseClient";
import { Pie, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
} from "chart.js";

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement
);

type Expense = {
  id: number;
  title: string;
  amount: number;
  category: string;
  date: string;
};

function App() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Food");
  const [date, setDate] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

 
  const fetchExpenses = async () => {
    const { data, error } = await supabase.from("expenses").select("*");

    if (error) {
      console.log(error);
    } else {
      setExpenses(data || []);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, []);


  const addExpense = async () => {
    if (!title || !amount) return;

    const { error } = await supabase.from("expenses").insert([
      {
        title,
        amount: Number(amount),
        category,
        date,
      },
    ]);

    if (!error) {
      setTitle("");
      setAmount("");
      setCategory("Food");
      setDate("");
      fetchExpenses();
    }
  };


  const deleteExpense = async (id: number) => {
    const { error } = await supabase
      .from("expenses")
      .delete()
      .eq("id", id);

    if (!error) {
      fetchExpenses();
    }
  };


  const totalExpenses = expenses
    .reduce((sum, exp) => sum + Number(exp.amount), 0)
    .toFixed(2);


  const categoryTotals = expenses.reduce((acc: any, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + Number(exp.amount);
    return acc;
  }, {});

  const pieData = {
    labels: Object.keys(categoryTotals),
    datasets: [
      {
        label: "Spending by Category",
        data: Object.values(categoryTotals),
        backgroundColor: [
          "#FD5E71",
          "#64AB7F",
          "#FFB598",
          "#334F46",
          "#023C8B",
        ],
        borderWidth: 1,
      },
    ],
  };

  const monthlyTotals = expenses.reduce((acc: any, exp) => {
    const month = new Date(exp.date).toLocaleString("default", {
      month: "short",
      year: "numeric",
    });

    acc[month] = (acc[month] || 0) + Number(exp.amount);
    return acc;
  }, {});

  const lineData = {
    labels: Object.keys(monthlyTotals),
    datasets: [
      {
        label: "Monthly Spending",
        data: Object.values(monthlyTotals),
        borderColor: "#5260A5",
        backgroundColor: "#5260A5",
        tension: 0.3,
      },
    ],
  };

  const filteredExpenses = expenses.filter((exp) =>
    exp.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container">
      <h2>Expense Tracker</h2>
      <input
        placeholder="Search by title..."
        value={searchTerm}
        onChange={(e) => setSearchTerm(e.target.value)}
      />
      <div className="formRow">
        <input
          placeholder="Title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />

        <input
          type="number"
          placeholder="Amount"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
        />

        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
        >
          <option value="Food">Food</option>
          <option value="Transport">Transport</option>
          <option value="Shopping">Shopping</option>
          <option value="Bills">Bills</option>
          <option value="Other">Other</option>
        </select>

        <button onClick={addExpense}>Add Expense</button>
      </div>

      <h3>Total Spending: ${totalExpenses}</h3>

      <div style={{ width: "300px", marginBottom: "20px" }}>
        <Pie data={pieData} />
      </div>

      <div style={{ width: "500px", marginBottom: "20px" }}>
        <Line data={lineData} />
      </div>

      <ul>
        {filteredExpenses.map((exp) => (
          <li key={exp.id}>
            {exp.title} - ${exp.amount} ({exp.category}) -{" "}
            {new Date(exp.date).toLocaleDateString()}

            <button onClick={() => deleteExpense(exp.id)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;