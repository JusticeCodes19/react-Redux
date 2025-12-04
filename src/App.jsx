import React, { useState } from "react";
import { createStore } from "redux";
import { Provider, useDispatch, useSelector } from "react-redux";

// ---------------- REDUX SETUP ----------------
const initialState = {
  tasks: [],
  filter: "all", // all | done | not
};

function reducer(state = initialState, action) {
  switch (action.type) {
    case "ADD_TASK":
      return {
        ...state,
        tasks: [...state.tasks, action.payload],
      };

    case "TOGGLE_TASK":
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload ? { ...task, isDone: !task.isDone } : task
        ),
      };

    case "EDIT_TASK":
      return {
        ...state,
        tasks: state.tasks.map((task) =>
          task.id === action.payload.id
            ? { ...task, description: action.payload.description }
            : task
        ),
      };

    case "SET_FILTER":
      return { ...state, filter: action.payload };

    default:
      return state;
  }
}

const store = createStore(reducer);

// ---------------- COMPONENTS ----------------
function AddTask() {
  const [desc, setDesc] = useState("");
  const dispatch = useDispatch();

  const addTask = () => {
    if (!desc.trim()) return;
    dispatch({
      type: "ADD_TASK",
      payload: { id: Date.now(), description: desc, isDone: false },
    });
    setDesc("");
  };

  return (
    <div className="p-4 flex gap-2">
      <input
        placeholder="Add new task..."
        value={desc}
        onChange={(e) => setDesc(e.target.value)}
        className="border p-2 rounded w-full"
      />
      <button onClick={addTask} className="bg-blue-500 text-white px-4 rounded">
        Add
      </button>
    </div>
  );
}

function Task({ task }) {
  const dispatch = useDispatch();
  const [editMode, setEditMode] = useState(false);
  const [newDesc, setNewDesc] = useState(task.description);

  const saveEdit = () => {
    dispatch({ type: "EDIT_TASK", payload: { id: task.id, description: newDesc } });
    setEditMode(false);
  };

  return (
    <div className="p-3 border rounded mb-2 flex justify-between items-center">
      {editMode ? (
        <input
          value={newDesc}
          onChange={(e) => setNewDesc(e.target.value)}
          className="border p-1 rounded w-2/3"
        />
      ) : (
        <span className={task.isDone ? "line-through" : ""}>{task.description}</span>
      )}

      <div className="flex gap-2">
        <button
          onClick={() => dispatch({ type: "TOGGLE_TASK", payload: task.id })}
          className="px-2 py-1 bg-green-500 text-white rounded"
        >
          {task.isDone ? "Undo" : "Done"}
        </button>

        {editMode ? (
          <button onClick={saveEdit} className="px-2 py-1 bg-blue-500 text-white rounded">
            Save
          </button>
        ) : (
          <button onClick={() => setEditMode(true)} className="px-2 py-1 bg-yellow-500 text-white rounded">
            Edit
          </button>
        )}
      </div>
    </div>
  );
}

function ListTask() {
  const { tasks, filter } = useSelector((state) => state);

  const filtered = tasks.filter((t) => {
    if (filter === "done") return t.isDone;
    if (filter === "not") return !t.isDone;
    return true;
  });

  return (
    <div className="p-4">
      {filtered.map((task) => (
        <Task key={task.id} task={task} />
      ))}
    </div>
  );
}

function FilterButtons() {
  const dispatch = useDispatch();

  return (
    <div className="flex gap-3 p-4">
      <button onClick={() => dispatch({ type: "SET_FILTER", payload: "all" })} className="px-3 py-1 bg-gray-300 rounded">
        All
      </button>
      <button onClick={() => dispatch({ type: "SET_FILTER", payload: "done" })} className="px-3 py-1 bg-gray-300 rounded">
        Done
      </button>
      <button onClick={() => dispatch({ type: "SET_FILTER", payload: "not" })} className="px-3 py-1 bg-gray-300 rounded">
        Not Done
      </button>
    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <div className="max-w-xl mx-auto mt-10 shadow p-6 rounded">
        <h1 className="text-2xl font-bold mb-4 text-center">Redux ToDo App</h1>
        <AddTask />
        <FilterButtons />
        <ListTask />
      </div>
    </Provider>
  );
}
