import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Register() {

  const [name,setName] =
    useState("");

  const [email,setEmail] =
    useState("");

  const [password,setPassword] =
    useState("");

  const navigate =
    useNavigate();

  const submit = async (e) => {

    e.preventDefault();

    try {

      await api.post(
        "/auth/register",
        {
          name,
          email,
          password
        }
      );

      navigate("/");

    } catch (err) {

      alert(
        err.response?.data?.message
      );

    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900">

      <form
        onSubmit={submit}
        className="w-full max-w-md rounded-xl bg-slate-800 p-6"
      >

        <h1 className="mb-6 text-center text-3xl font-bold text-white">
          Register
        </h1>

        <input
          className="mb-4 w-full rounded-lg bg-slate-700 p-3 text-white placeholder-slate-400"
          placeholder="Name"
          onChange={(e)=>
            setName(e.target.value)
          }
        />

        <input
          className="mb-4 w-full rounded-lg bg-slate-700 p-3 text-white placeholder-slate-400"
          placeholder="Email"
          onChange={(e)=>
            setEmail(e.target.value)
          }
        />

        <input
          type="password"
          className="mb-4 w-full rounded-lg bg-slate-700 p-3 text-white placeholder-slate-400"
          placeholder="Password"
          onChange={(e)=>
            setPassword(e.target.value)
          }
        />

        <button
          className="w-full rounded-lg bg-green-600 p-3 text-white"
        >
          Register
        </button>

        <p className="mt-4 text-center text-white">
          Already Registered?

          <Link
            to="/"
            className="ml-2 text-blue-400"
          >
            Login
          </Link>

        </p>

      </form>

    </div>
  );
}