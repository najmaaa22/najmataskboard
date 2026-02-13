import { useEffect, useState } from "react";
const API = "http://localhost:5000/tasks";

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await fetch(API);
        const data = await res.json();
        setTasks(data);
      } catch (err) {
        console.error("Error loading tasks:", err);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  async function fetchTasks() {
    setLoading(true);
    try {
      const res = await fetch(API);
      const data = await res.json();
      setTasks(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  }

  async function addTask() {
    if (!title.trim()) return alert("Title required");

    try {
      await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, description })
      });
      setTitle("");
      setDescription("");
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  }

  async function deleteTask(id) {
    if (!window.confirm("Are you sure you want to delete this task?")) return;
    try {
      await fetch(`${API}/${id}`, { method: "DELETE" });
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  }

  async function moveTask(task, direction) {
    const statuses = ["Todo", "In Progress", "Done"];
    let idx = statuses.indexOf(task.status);
    idx += direction;
    if (idx < 0 || idx >= statuses.length) return;
    const updatedTask = { ...task, status: statuses[idx] };

    try {
      await fetch(`${API}/${task.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedTask)
      });
      fetchTasks();
    } catch (err) {
      console.error(err);
    }
  }

  const groupedTasks = {
    Todo: tasks.filter(t => t.status === "Todo"),
    "In Progress": tasks.filter(t => t.status === "In Progress"),
    Done: tasks.filter(t => t.status === "Done")
  };

  return (
    <div className="container">
      <h1 className="main-title">TaskBoard </h1>

      <div className="task-form">
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={e => setTitle(e.target.value)}
        />
        <input
          type="text"
          placeholder="Task description (optional)"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />
        <button onClick={addTask}>Add Task</button>
      </div>

      {loading && <div className="loading">Loading...</div>}

      <div className="board">
        {Object.keys(groupedTasks).map(status => (
          <div key={status} className="column">
            <h2>{status}</h2>
            {groupedTasks[status].map(task => (
              <div key={task.id} className="task">
                <div className="task-info">
                  <p className="task-title">{task.title}</p>
                  {task.description && <p className="task-desc">{task.description}</p>}
                </div>
                <div className="buttons">
                  <button onClick={() => moveTask(task, -1)} disabled={task.status === "Todo"} className="move back">
                    ←
                  </button>
                  <button onClick={() => moveTask(task, 1)} disabled={task.status === "Done"} className="move forward">
                    →
                  </button>
                  <button onClick={() => deleteTask(task.id)} className="delete">Delete</button>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
