import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";

export default function Dashboard() {

  const [roomId,setRoomId] =
    useState("");

  const navigate =
    useNavigate();

  const createRoom =
    async () => {

      try {

        const res =
          await api.post(
            "/rooms"
          );

        navigate(
          `/room/${res.data.roomId}`
        );

      } catch (err) {

        console.log(err);

      }
    };

  const joinRoom = () => {

    if(!roomId) return;

    navigate(
      `/room/${roomId}`
    );
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900">

      <div className="w-full max-w-lg rounded-xl bg-slate-800 p-6">

        <h1 className="mb-8 text-center text-3xl font-bold text-white">
          Dashboard
        </h1>

        <button
          onClick={createRoom}
          className="mb-4 w-full rounded-lg bg-green-600 p-3 text-white"
        >
          Create Room
        </button>

        <input
          placeholder="Enter Room ID"
          className="mb-4 w-full rounded-lg p-3"
          value={roomId}
          onChange={(e)=>
            setRoomId(e.target.value)
          }
        />

        <button
          onClick={joinRoom}
          className="w-full rounded-lg bg-blue-600 p-3 text-white"
        >
          Join Room
        </button>

      </div>

    </div>
  );
}