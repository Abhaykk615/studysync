import { useState, useEffect } from "react";
import { auth, db } from "../firebase";
import {
  collection,
  addDoc,
  query,
  onSnapshot,
  orderBy,
  deleteDoc,
  doc,
  where,
} from "firebase/firestore";
import { signOut, onAuthStateChanged } from "firebase/auth";
import { useNavigate } from "react-router-dom";

const Dashboard = () => {
  const [user, setUser] = useState(null);
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [tasks, setTasks] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
      } else {
        navigate("/");
      }
    });
    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, "tasks"),
      where("uid", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));
      setTasks(data);
    });

    return () => unsubscribe();
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate("/");
    } catch (err) {
      alert("Logout failed: " + err.message);
    }
  };

  const addTask = async (e) => {
    e.preventDefault();
    if (!title || !desc) return alert("Please fill all fields");

    try {
      if (!user) return alert("User not authenticated");
      await addDoc(collection(db, "tasks"), {
        title,
        desc,
        createdAt: new Date(),
        uid: user.uid,
      });
      setTitle("");
      setDesc("");
    } catch (err) {
      alert("Error adding task: " + err.message);
    }
  };

  const deleteTask = async (id) => {
    try {
      await deleteDoc(doc(db, "tasks", id));
    } catch (err) {
      alert("Error deleting task: " + err.message);
    }
  };

  return (
    <div className="min-h-screen bg-black text-white px-6 py-10">
      <div className="max-w-5xl mx-auto">
        <div className="flex justify-between items-center mb-10 border-b border-gray-700 pb-4">
          <h2 className="text-3xl font-bold">Welcome, {user?.email}</h2>
          <button
            onClick={handleLogout}
            className="bg-gradient-to-r from-red-500 to-red-700 hover:from-red-600 hover:to-red-800 px-6 py-2 rounded-full font-medium shadow-lg transition"
          >
            Logout
          </button>
        </div>

        <form
          onSubmit={addTask}
          className="bg-zinc-900 p-8 rounded-3xl border border-gray-700 shadow-xl space-y-5 mb-10"
        >
          <h3 className="text-2xl font-semibold text-center text-gray-200 mb-4">Add a New Task</h3>
          <input
            type="text"
            placeholder="Task Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full p-4 rounded-xl bg-black border border-gray-600 text-white placeholder-gray-400"
          />
          <textarea
            placeholder="Description"
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            className="w-full p-4 rounded-xl bg-black border border-gray-600 text-white placeholder-gray-400"
          />
          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-xl font-semibold shadow-md text-white"
          >
            Add Task
          </button>
        </form>

        <div>
          <h3 className="text-2xl font-semibold mb-5 border-b border-gray-700 pb-2">Your Tasks</h3>
          <div className="grid gap-6 md:grid-cols-2">
            {tasks.map((task) => (
              <div
                key={task.id}
                className="bg-zinc-900 p-6 rounded-2xl border border-gray-700 shadow-md hover:shadow-2xl transition"
              >
                <h4 className="text-xl font-bold text-blue-400 mb-2">{task.title}</h4>
                <p className="text-gray-300 mb-4">{task.desc}</p>
                <button
                  onClick={() => deleteTask(task.id)}
                  className="text-sm text-red-400 hover:text-red-500 font-medium"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
