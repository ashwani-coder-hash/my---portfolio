
import { useState, useEffect } from "react";
import "./App.css";

function App() {
  const [task, setTask] = useState("");

  const [tasks, setTasks] = useState(() => {
    const savedTasks = localStorage.getItem("my-tasks");
    return savedTasks ? JSON.parse(savedTasks) : [];
  });

  // Save tasks whenever the list changes
  useEffect(() => {
    localStorage.setItem("my-tasks", JSON.stringify(tasks));
  }, [tasks]);

  // Add a new task
  function addTask() {
    if (task.trim() === "") {
      return;
    }

    const newTask = {
      id: Date.now(),
      text: task.trim(),
      completed: false
    };

    setTasks([...tasks, newTask]);
    setTask("");
  }

  // Mark task as completed or pending
  function toggleTask(id) {
    setTasks(
      tasks.map((item) =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  }

  // Delete a task
  function deleteTask(id) {
    setTasks(tasks.filter((item) => item.id !== id));
  }

  const pendingTasks = tasks.filter(
    (item) => !item.completed
  ).length;

  return (
    <div className="todo-container">

      <h1>My To-Do List</h1>

      <p>Manage your daily tasks</p>

      <div className="input-section">
        <input
          type="text"
          placeholder="Enter a new task..."
          value={task}
          onChange={(event) => setTask(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Enter") addTask();
          }}
        />

        <button onClick={addTask}>
          Add Task
        </button>
      </div>

      <h3>Pending Tasks: {pendingTasks}</h3>

      <div className="task-list">
        {tasks.length === 0 ? (
          <p>No tasks yet. Add your first task!</p>
        ) : (
          tasks.map((item) => (
            <div className="task-item" key={item.id}>

              <span
                className={
                  item.completed ? "completed" : ""
                }
                onClick={() => toggleTask(item.id)}
              >
                {item.text}
              </span>

              <button
                className="delete-btn"
                onClick={() => deleteTask(item.id)}
              >
                Delete
              </button>

            </div>
          ))
        )}
      </div>

    </div>
  );
}

export default App;
