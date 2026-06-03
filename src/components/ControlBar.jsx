export default function ControlBar({ toggleMic, toggleCamera, leaveRoom }) {
    return (
        <div className="flex gap-4 rounded-xl bg-slate-800 p-4">
            <button
                onClick={toggleMic}
                className="rounded-lg bg-blue-600 px-6 py-2 text-white"
            >
                Mic
            </button>

            <button
                onClick={toggleCamera}
                className="rounded-lg bg-blue-600 px-6 py-2 text-white"
            >
                Camera
            </button>

            <button
                onClick={leaveRoom}
                className="rounded-lg bg-red-600 px-6 py-2 text-white"
            >
                Leave
            </button>
        </div>
    );
}