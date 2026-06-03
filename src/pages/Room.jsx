import {
  useEffect,
  useRef,
  useState
} from "react";

import { useParams } from "react-router-dom";

import socket from "../services/socket";

import VideoCard from "../components/VideoCard";
import ParticipantList from "../components/ParticipantList";
import ControlBar from "../components/ControlBar";

export default function Room() {

  const { roomId } = useParams();

  const localStream =
    useRef(null);

  const peers =
    useRef({});

  const [participants,setParticipants] =
    useState([]);

  const [remoteStreams,setRemoteStreams] =
    useState({});

  const [localVideo,setLocalVideo] =
    useState(null);

  useEffect(() => {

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

      const stream =
        await navigator.mediaDevices.getUserMedia({
          video:true,
          audio:true
        });

      localStream.current =
        stream;

      setLocalVideo(stream);

      const user =
        JSON.parse(
          localStorage.getItem("user")
        );

      socket.emit(
        "join-room",
        {
          roomId,
          name:user.name
        }
      );

      registerSocketEvents();

    } catch(err) {

      console.log(err);

    }
  };

  const registerSocketEvents = () => {

    socket.on(
      "participants",
      (users) => {
        setParticipants(users);
      }
    );

    socket.on(
      "existing-users",
      async (users) => {

        for(const user of users){

          await createOffer(
            user.socketId
          );

        }

      }
    );

    socket.on(
      "user-joined",
      async ({ socketId }) => {

        await createOffer(
          socketId
        );

      }
    );

    socket.on(
      "offer",
      async ({
        offer,
        sender
      }) => {

        const peer =
          createPeer(sender);

        await peer.setRemoteDescription(
          new RTCSessionDescription(
            offer
          )
        );

        const answer =
          await peer.createAnswer();

        await peer.setLocalDescription(
          answer
        );

        socket.emit(
          "answer",
          {
            target:sender,
            answer
          }
        );

      }
    );

    socket.on(
      "answer",
      async ({
        answer,
        sender
      }) => {

        const peer =
          peers.current[sender];

        if(!peer) return;

        await peer.setRemoteDescription(
          new RTCSessionDescription(
            answer
          )
        );

      }
    );

    socket.on(
      "ice-candidate",
      async ({
        candidate,
        sender
      }) => {

        const peer =
          peers.current[sender];

        if(!peer) return;

        await peer.addIceCandidate(
          new RTCIceCandidate(
            candidate
          )
        );

      }
    );

    socket.on(
      "user-left",
      (socketId) => {

        if(
          peers.current[socketId]
        ){

          peers.current[socketId]
            .close();

          delete peers.current[
            socketId
          ];

        }

        setRemoteStreams(
          prev => {

            const updated =
              { ...prev };

            delete updated[
              socketId
            ];

            return updated;

          }
        );

      }
    );
  };

  const createPeer = (
    socketId
  ) => {

    const peer =
      new RTCPeerConnection({
        iceServers:[
          {
            urls:
            "stun:stun.l.google.com:19302"
          }
        ]
      });

    localStream.current
      .getTracks()
      .forEach(track => {

        peer.addTrack(
          track,
          localStream.current
        );

      });

    peer.onicecandidate =
      (event) => {

        if(event.candidate){

          socket.emit(
            "ice-candidate",
            {
              target:socketId,
              candidate:
                event.candidate
            }
          );

        }

      };

    peer.ontrack =
      (event) => {

        const stream =
          event.streams[0];

        setRemoteStreams(
          prev => ({
            ...prev,
            [socketId]:stream
          })
        );

      };

    peers.current[
      socketId
    ] = peer;

    return peer;
  };

  const createOffer =
    async (socketId) => {

      const peer =
        createPeer(socketId);

      const offer =
        await peer.createOffer();

      await peer.setLocalDescription(
        offer
      );

      socket.emit(
        "offer",
        {
          target:socketId,
          offer
        }
      );
    };

  const toggleMic = () => {

    const audioTrack =
      localStream.current
        .getAudioTracks()[0];

    audioTrack.enabled =
      !audioTrack.enabled;
  };

  const toggleCamera = () => {

    const videoTrack =
      localStream.current
        .getVideoTracks()[0];

    videoTrack.enabled =
      !videoTrack.enabled;
  };

  const leaveRoom = () => {

    Object.values(
      peers.current
    ).forEach(peer =>
      peer.close()
    );

    localStream.current
      ?.getTracks()
      .forEach(track =>
        track.stop()
      );

    window.location.href =
      "/dashboard";
  };

  return (
    <div className="min-h-screen bg-slate-900 p-4">

      <h1 className="mb-6 text-center text-3xl font-bold text-white">
        Room : {roomId}
      </h1>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">

        <div className="lg:col-span-3">

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

            <VideoCard
              stream={localVideo}
              muted={true}
              name="You"
            />

            {
              Object.entries(
                remoteStreams
              ).map(
                ([id,stream]) => (

                  <VideoCard
                    key={id}
                    stream={stream}
                    muted={false}
                    name={id}
                  />

                )
              )
            }

          </div>

        </div>

        <ParticipantList
          participants={
            participants
          }
        />

      </div>

      <div className="mt-6 flex justify-center">

        <ControlBar
          toggleMic={
            toggleMic
          }
          toggleCamera={
            toggleCamera
          }
          leaveRoom={
            leaveRoom
          }
        />

      </div>

    </div>
  );
}