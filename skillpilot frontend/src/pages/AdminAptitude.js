import React, { useEffect, useState } from "react";
import api from "../api";
import { toast } from "react-toastify";

const AdminAptitude = () => {

  const [questions, setQuestions] = useState([]);

  const [form, setForm] = useState({
    question: "",
    option1: "",
    option2: "",
    option3: "",
    option4: "",
    correctAnswer: 0,
    category: "quantitative",
    difficulty: "easy",
  });


  /* ================= LOAD ================= */

  const fetchQuestions = async () => {
    try {
      const res = await api.get("/api/aptitude");
      setQuestions(res.data);
    } catch {
      toast.error("Failed to load questions");
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);


  /* ================= SUBMIT ================= */

  const handleSubmit = async () => {
    try {

      const payload = {
        question: form.question,

        options: [
          form.option1,
          form.option2,
          form.option3,
          form.option4,
        ],

        correctAnswer: Number(form.correctAnswer),
        category: form.category,
        difficulty: form.difficulty,
      };

      // Validation (Frontend)
      if (
        !payload.question ||
        payload.options.some(o => !o)
      ) {
        toast.error("Fill all fields");
        return;
      }

      await api.post("/api/aptitude/add", payload);

      toast.success("Question added!");

      setForm({
        question: "",
        option1: "",
        option2: "",
        option3: "",
        option4: "",
        correctAnswer: 0,
        category: "quantitative",
        difficulty: "easy",
      });

      fetchQuestions();

    } catch (err) {
      console.error(err);
      toast.error("Add failed");
    }
  };


  /* ================= UI ================= */

  return (

    <div className="p-6">

      <h2 className="text-2xl font-bold mb-4">
        🧠 Manage Aptitude Questions
      </h2>


      {/* FORM */}

      <div className="bg-white p-5 rounded shadow mb-6">

        <input
          placeholder="Question"
          value={form.question}
          onChange={(e) =>
            setForm({ ...form, question: e.target.value })
          }
          className="border p-2 w-full mb-2"
        />

        <input
          placeholder="Option 1"
          value={form.option1}
          onChange={(e) =>
            setForm({ ...form, option1: e.target.value })
          }
          className="border p-2 w-full mb-2"
        />

        <input
          placeholder="Option 2"
          value={form.option2}
          onChange={(e) =>
            setForm({ ...form, option2: e.target.value })
          }
          className="border p-2 w-full mb-2"
        />

        <input
          placeholder="Option 3"
          value={form.option3}
          onChange={(e) =>
            setForm({ ...form, option3: e.target.value })
          }
          className="border p-2 w-full mb-2"
        />

        <input
          placeholder="Option 4"
          value={form.option4}
          onChange={(e) =>
            setForm({ ...form, option4: e.target.value })
          }
          className="border p-2 w-full mb-2"
        />


        {/* Correct Answer */}

        <select
          value={form.correctAnswer}
          onChange={(e) =>
            setForm({
              ...form,
              correctAnswer: e.target.value,
            })
          }
          className="border p-2 w-full mb-2"
        >
          <option value={0}>Option 1</option>
          <option value={1}>Option 2</option>
          <option value={2}>Option 3</option>
          <option value={3}>Option 4</option>
        </select>


        {/* Category */}

        <select
          value={form.category}
          onChange={(e) =>
            setForm({ ...form, category: e.target.value })
          }
          className="border p-2 w-full mb-2"
        >
          <option value="quantitative">Quantitative</option>
          <option value="logical">Logical</option>
          <option value="verbal">Verbal</option>
        </select>


        {/* Difficulty */}

        <select
          value={form.difficulty}
          onChange={(e) =>
            setForm({ ...form, difficulty: e.target.value })
          }
          className="border p-2 w-full mb-4"
        >
          <option value="easy">Easy</option>
          <option value="medium">Medium</option>
          <option value="hard">Hard</option>
        </select>


        <button
          onClick={handleSubmit}
          className="bg-green-600 text-white px-4 py-2 rounded"
        >
          ➕ Add Question
        </button>

      </div>


      {/* LIST */}

      <h3 className="font-semibold mb-2">All Questions</h3>

      {questions.map((q) => (

        <div
          key={q._id}
          className="border p-3 mb-2 rounded"
        >
          {q.question}
        </div>

      ))}

    </div>
  );
};

export default AdminAptitude;