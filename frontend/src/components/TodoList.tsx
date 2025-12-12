import { useState, useEffect } from "react";
import { api, Todo } from "../services/api";

interface TodoListProps {
  token: string;
}

function TodoList({ token }: TodoListProps) {
  const [todos, setTodos] = useState<Todo[]>([]);
  const [newTodoTitle, setNewTodoTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingTitle, setEditingTitle] = useState("");

  useEffect(() => {
    loadTodos();
  }, []);

  const loadTodos = async () => {
    try {
      setLoading(true);
      const data = await api.getTodos(token);
      setTodos(data);
      setError("");
    } catch (err) {
      setError("Failed to load todos");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTodo = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTodoTitle.trim()) return;

    try {
      const newTodo = await api.createTodo(token, newTodoTitle);
      setTodos([newTodo, ...todos]);
      setNewTodoTitle("");
      setError("");
    } catch (err) {
      setError("Failed to create todo");
      console.error(err);
    }
  };

  const handleToggleComplete = async (todo: Todo) => {
    try {
      const updated = await api.updateTodo(token, todo.id, {
        completed: !todo.completed
      });
      setTodos(todos.map(t => t.id === todo.id ? updated : t));
      setError("");
    } catch (err) {
      setError("Failed to update todo");
      console.error(err);
    }
  };

  const handleDeleteTodo = async (id: number) => {
    try {
      await api.deleteTodo(token, id);
      setTodos(todos.filter(t => t.id !== id));
      setError("");
    } catch (err) {
      setError("Failed to delete todo");
      console.error(err);
    }
  };

  const startEditing = (todo: Todo) => {
    setEditingId(todo.id);
    setEditingTitle(todo.title);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditingTitle("");
  };

  const handleUpdateTitle = async (id: number) => {
    if (!editingTitle.trim()) {
      cancelEditing();
      return;
    }

    try {
      const updated = await api.updateTodo(token, id, {
        title: editingTitle
      });
      setTodos(todos.map(t => t.id === id ? updated : t));
      setError("");
      cancelEditing();
    } catch (err) {
      setError("Failed to update todo");
      console.error(err);
    }
  };

  const handleEditKeyDown = (e: React.KeyboardEvent, id: number) => {
    if (e.key === "Enter") {
      handleUpdateTitle(id);
    } else if (e.key === "Escape") {
      cancelEditing();
    }
  };

  if (loading) {
    return <div>Loading todos...</div>;
  }

  return (
    <div className="todo-list">
      <h2>My TODOs</h2>

      {error && <div className="error">{error}</div>}

      <form onSubmit={handleCreateTodo} className="todo-form">
        <input
          type="text"
          value={newTodoTitle}
          onChange={(e) => setNewTodoTitle(e.target.value)}
          placeholder="Add a new todo..."
          className="todo-input"
        />
        <button type="submit" className="todo-submit">Add</button>
      </form>

      <ul className="todos">
        {todos.map((todo) => (
          <li key={todo.id} className="todo-item">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => handleToggleComplete(todo)}
              className="todo-checkbox"
            />
            {editingId === todo.id ? (
              <input
                type="text"
                value={editingTitle}
                onChange={(e) => setEditingTitle(e.target.value)}
                onKeyDown={(e) => handleEditKeyDown(e, todo.id)}
                onBlur={() => handleUpdateTitle(todo.id)}
                className="todo-edit-input"
                autoFocus
              />
            ) : (
              <span
                className={todo.completed ? "completed" : ""}
                onDoubleClick={() => startEditing(todo)}
                style={{ cursor: "pointer" }}
              >
                {todo.title}
              </span>
            )}
            <button
              onClick={() => handleDeleteTodo(todo.id)}
              className="todo-delete"
            >
              Delete
            </button>
          </li>
        ))}
      </ul>

      {todos.length === 0 && !loading && (
        <p className="empty-message">No todos yet. Add one above!</p>
      )}
    </div>
  );
}

export default TodoList;
