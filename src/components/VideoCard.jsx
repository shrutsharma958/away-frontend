import { useEffect, useRef } from "react";

export default function VideoCard({
  stream,
  muted,
  name
}) {

  const videoRef =
    useRef();

  useEffect(() => {

    if(
      videoRef.current &&
      stream
    ) {
      videoRef.current.srcObject =
        stream;
    }

  }, [stream]);

  return (
    <div className="rounded-xl bg-slate-800 p-2">

      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={muted}
        className="aspect-video w-full rounded-lg bg-black"
      />

      <p className="mt-2 text-center text-white">
        {name}
      </p>

    </div>
  );
}
