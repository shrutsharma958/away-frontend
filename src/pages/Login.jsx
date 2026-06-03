import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../contexts/authContext";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await api.post("/auth/login", {
        email,
        password,
      });

      login(res.data);

      navigate("/dashboard");
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Login Failed"
      );
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900">

      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-xl bg-slate-800 p-6"
      >
        <h1 className="mb-6 text-center text-3xl font-bold text-white">
          Login
        </h1>

        <input
          className="mb-4 w-full rounded-lg bg-slate-700 p-3 text-white placeholder-slate-400"
          placeholder="Email"
          value={email}
          onChange={(e)=>
            setEmail(e.target.value)
          }
        />

        <input
          type="password"
          className="mb-4 w-full rounded-lg bg-slate-700 p-3 text-white placeholder-slate-400"
          placeholder="Password"
          value={password}
          onChange={(e)=>
            setPassword(e.target.value)
          }
        />

        <button
          className="w-full rounded-lg bg-blue-600 p-3 text-white"
        >
          Login
        </button>

        <p className="mt-4 text-center text-white">
          No Account?

          <Link
            className="ml-2 text-blue-400"
            to="/register"
          >
            Register
          </Link>
        </p>
      </form>

    </div>
  );
}