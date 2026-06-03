import {
  useEffect,
  useRef,
  useState
} from "react";

import { useParams, useNavigate } from "react-router-dom";
import socket from "../services/socket";
import VideoCard from "../components/VideoCard";
import ParticipantList from "../components/ParticipationList";
import ControlBar from "../components/ControlBar";

// ICE servers config — STUN + free TURN relays for NAT traversal
const ICE_SERVERS = {
  iceServers: [
    { urls: "stun:stun.l.google.com:19302" },
    { urls: "stun:stun1.l.google.com:19302" },
    {
      urls: "turn:openrelay.metered.ca:80",
      username: "openrelayproject",
      credential: "openrelayproject"
    },
    {
      urls: "turn:openrelay.metered.ca:443",
      username: "openrelayproject",
      credential: "openrelayproject"
    },
    {
      urls: "turn:openrelay.metered.ca:443?transport=tcp",
      username: "openrelayproject",
      credential: "openrelayproject"
    }
  ]
};

export default function Room() {

  const { roomId } = useParams();
  const navigate = useNavigate();

  const localStream = useRef(null);
  const peers = useRef({});
  const initialized = useRef(false);

  const [participants, setParticipants] = useState([]);
  const [remoteStreams, setRemoteStreams] = useState({});
  const [localVideo, setLocalVideo] = useState(null);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    initialize();

    return () => {
      socket.off("participants");
      socket.off("existing-users");
      socket.off("user-joined");
      socket.off("offer");
      socket.off("answer");
      socket.off("ice-candidate");
      socket.off("user-left");
    };

  }, []);

  const initialize = async () => {
    try {
      let stream;

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: true
        });
        console.log("Got media stream, tracks:", stream.getTracks().map(t => `${t.kind}:${t.readyState}`));
      } catch (err) {
        console.warn("Camera/mic not available, joining without media:", err.message);
        stream = new MediaStream();
      }

      localStream.current = stream;
      setLocalVideo(stream);

      const user = JSON.parse(localStorage.getItem("user"));

      console.log("Joining room:", roomId, "as:", user.name, "| socket id:", socket.id);

      registerSocketEvents();

      socket.emit("join-room", {
        roomId,
        name: user.name
      });

    } catch (err) {
      console.error("INIT ERROR:", err);
    }
  };

  const registerSocketEvents = () => {

    socket.on("participants", (users) => {
      console.log("Participants update:", users);
      setParticipants(users);
    });

    // When I join, the server sends me the list of users already in the room.
    // I (the new joiner) create offers to each existing user.
    socket.on("existing-users", async (users) => {
      console.log("Existing users in room:", users);
      for (const user of users) {
        if (user.socketId !== socket.id) {
          console.log("Creating offer to existing user:", user.socketId);
          await createOffer(user.socketId);
        }
      }
    });

    // When someone new joins after me, I do NOT create an offer.
    // The new joiner will send me an offer via the "existing-users" flow.
    socket.on("user-joined", ({ socketId, name }) => {
      console.log("New user joined:", name, socketId, "— waiting for their offer");
      // Do nothing here — the new user will send us an offer
    });

    // I receive an offer from someone (either a new joiner who sees me as existing,
    // or in any renegotiation). I create an answer.
    socket.on("offer", async ({ offer, sender }) => {
      console.log("Received offer from:", sender);
      try {
        // If we already have a peer for this sender, close it first to avoid conflicts
        if (peers.current[sender]) {
          console.log("Closing existing peer for:", sender);
          peers.current[sender].close();
          delete peers.current[sender];
        }

        const peer = createPeer(sender);
        await peer.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await peer.createAnswer();
        await peer.setLocalDescription(answer);
        socket.emit("answer", { target: sender, answer });
        console.log("Sent answer to:", sender);
      } catch (err) {
        console.error("Error handling offer from", sender, err);
      }
    });

    socket.on("answer", async ({ answer, sender }) => {
      console.log("Received answer from:", sender);
      const peer = peers.current[sender];
      if (!peer) {
        console.warn("No peer found for answer from:", sender);
        return;
      }
      try {
        await peer.setRemoteDescription(new RTCSessionDescription(answer));
        console.log("Set remote description for:", sender);
      } catch (err) {
        console.error("Error setting remote description from", sender, err);
      }
    });

    socket.on("ice-candidate", async ({ candidate, sender }) => {
      const peer = peers.current[sender];
      if (!peer) {
        console.warn("No peer for ICE candidate from:", sender);
        return;
      }
      try {
        await peer.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (err) {
        console.error("Error adding ICE candidate from", sender, err);
      }
    });

    socket.on("user-left", (socketId) => {
      console.log("User left:", socketId);
      if (peers.current[socketId]) {
        peers.current[socketId].close();
        delete peers.current[socketId];
      }
      setRemoteStreams(prev => {
        const updated = { ...prev };
        delete updated[socketId];
        return updated;
      });
    });
  };

  const createPeer = (socketId) => {
    const peer = new RTCPeerConnection(ICE_SERVERS);

    // Add all local tracks to the peer connection
    if (localStream.current) {
      localStream.current.getTracks().forEach(track => {
        console.log(`Adding ${track.kind} track to peer ${socketId}`);
        peer.addTrack(track, localStream.current);
      });
    }

    peer.onicecandidate = (event) => {
      if (event.candidate) {
        socket.emit("ice-candidate", {
          target: socketId,
          candidate: event.candidate
        });
      }
    };

    peer.oniceconnectionstatechange = () => {
      console.log(`ICE state for ${socketId}:`, peer.iceConnectionState);
      if (peer.iceConnectionState === "failed" || peer.iceConnectionState === "disconnected") {
        console.warn(`Peer connection ${socketId} is ${peer.iceConnectionState}`);
      }
    };

    peer.ontrack = (event) => {
      console.log(`Received ${event.track.kind} track from ${socketId}`);
      const stream = event.streams[0];
      if (stream) {
        setRemoteStreams(prev => ({ ...prev, [socketId]: stream }));
      }
    };

    peers.current[socketId] = peer;
    return peer;
  };

  const createOffer = async (socketId) => {
    try {
      const peer = createPeer(socketId);
      const offer = await peer.createOffer();
      await peer.setLocalDescription(offer);
      socket.emit("offer", { target: socketId, offer });
      console.log("Sent offer to:", socketId);
    } catch (err) {
      console.error("Error creating offer for", socketId, err);
    }
  };

  const toggleMic = () => {
    const audioTrack = localStream.current?.getAudioTracks()[0];
    if (audioTrack) audioTrack.enabled = !audioTrack.enabled;
  };

  const toggleCamera = () => {
    const videoTrack = localStream.current?.getVideoTracks()[0];
    if (videoTrack) videoTrack.enabled = !videoTrack.enabled;
  };

  const leaveRoom = () => {
    Object.values(peers.current).forEach(peer => peer.close());
    localStream.current?.getTracks().forEach(track => track.stop());
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-slate-900 p-4">

      <h1 className="mb-6 text-center text-3xl font-bold text-white">
        Room : {roomId}
      </h1>

      <div className="mb-6 flex items-center justify-center gap-3">
        <p className="text-slate-400">Room ID:</p>
        <span className="rounded-lg bg-slate-700 px-4 py-2 font-mono text-white">
          {roomId}
        </span>
        <button
          onClick={() => {
            navigator.clipboard.writeText(roomId);
            alert("Room ID copied!");
          }}
          className="rounded-lg bg-blue-600 px-4 py-2 text-white"
        >
          Copy
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">

        <div className="lg:col-span-3">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

            <VideoCard stream={localVideo} muted={true} name="You" />

            {Object.entries(remoteStreams).map(([id, stream]) => (
              <VideoCard key={id} stream={stream} muted={false} name={id} />
            ))}

          </div>
        </div>

        <ParticipantList participants={participants} />

      </div>

      <div className="mt-6 flex justify-center">
        <ControlBar
          toggleMic={toggleMic}
          toggleCamera={toggleCamera}
          leaveRoom={leaveRoom}
        />
      </div>

    </div>
  );
}