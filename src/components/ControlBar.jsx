export default function ParticipantList({
  participants
}) {

  return (
    <div className="rounded-xl bg-slate-800 p-4">

      <h2 className="mb-4 text-white">
        Participants
      </h2>

      {
        participants.map(
          (user) => (
            <div
              key={user.socketId}
              className="mb-2 rounded bg-slate-700 p-2 text-white"
            >
              {user.name}
            </div>
          )
        )
      }

    </div>
  );
}