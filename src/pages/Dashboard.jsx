import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import { useAuth } from "../contexts/authContext";

export default function Dashboard() {
  const [roomId, setRoomId] = useState("");
  const [showProfile, setShowProfile] = useState(false);

  const navigate = useNavigate();

  const { user, logout } = useAuth();

  const createRoom = async () => {
    try {
      const res = await api.post("/rooms");
      navigate(`/room/${res.data.roomid}`);
    } catch (err) {
      console.log(err);
    }
  };

  const joinRoom = () => {
    if (!roomId) return;
    navigate(`/room/${roomId}`);
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const getInitial = () => {
    return user?.name ? user.name.charAt(0).toUpperCase() : "?";
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  };

  return (
    <div className="dashboard-root">

      {/* ── Nav bar ── */}
      <nav className="dashboard-nav">
        <span className="nav-logo">Away</span>

        <div className="nav-right">
          <div className="profile-wrapper">
            <button
              className="avatar-btn"
              onClick={() => setShowProfile(!showProfile)}
              title="Account"
            >
              {getInitial()}
            </button>

            {showProfile && (
              <div className="profile-dropdown">
                <div className="profile-header">
                  <div className="profile-avatar-lg">{getInitial()}</div>
                  <div>
                    <p className="profile-name">{user?.name}</p>
                    <p className="profile-email">{user?.email}</p>
                  </div>
                </div>
                <hr className="dropdown-divider" />
                <button onClick={handleLogout} className="logout-btn">
                  Sign out
                </button>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* ── Main content ── */}
      <main className="dashboard-main">
        <div className="hero-section">
          <h1 className="hero-heading">
            {getGreeting()}, {user?.name?.split(" ")[0] || "there"}
          </h1>
          <p className="hero-sub">Start or join a video call with anyone.</p>

          <div className="action-row">
            <button onClick={createRoom} className="btn-create">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M23 7l-7 5 7 5V7z"/>
                <rect x="1" y="5" width="15" height="14" rx="2" ry="2"/>
              </svg>
              New meeting
            </button>

            <div className="join-group">
              <input
                placeholder="Enter a code"
                className="join-input"
                value={roomId}
                onChange={(e) => setRoomId(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && joinRoom()}
              />
              <button
                onClick={joinRoom}
                className="btn-join"
                disabled={!roomId.trim()}
              >
                Join
              </button>
            </div>
          </div>
        </div>
      </main>

      {/* ── Scoped styles ── */}
      <style>{`
        .dashboard-root {
          min-height: 100vh;
          background-image:
            linear-gradient(160deg, rgba(10,15,30,.88), rgba(16,20,40,.82)),
            url('/dashboard-bg.png');
          background-size: cover;
          background-position: center;
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          color: #e2e8f0;
        }

        /* ── Nav ── */
        .dashboard-nav {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 14px 28px;
          border-bottom: 1px solid rgba(255,255,255,.06);
        }
        .nav-logo {
          font-size: 22px;
          font-weight: 700;
          letter-spacing: -0.5px;
          color: #fff;
        }
        .nav-right { display: flex; align-items: center; gap: 12px; }

        /* ── Avatar button ── */
        .profile-wrapper { position: relative; }
        .avatar-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: none;
          background: #4f6d7a;
          color: #fff;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          display: grid;
          place-items: center;
          transition: box-shadow .15s;
        }
        .avatar-btn:hover { box-shadow: 0 0 0 3px rgba(79,109,122,.45); }

        /* ── Profile dropdown ── */
        .profile-dropdown {
          position: absolute;
          right: 0;
          top: calc(100% + 8px);
          width: 280px;
          background: #1e293b;
          border: 1px solid rgba(255,255,255,.08);
          border-radius: 10px;
          padding: 16px;
          box-shadow: 0 12px 32px rgba(0,0,0,.4);
          z-index: 50;
        }
        .profile-header {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .profile-avatar-lg {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          background: #4f6d7a;
          color: #fff;
          font-size: 18px;
          font-weight: 600;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }
        .profile-name {
          font-weight: 600;
          font-size: 15px;
          color: #f1f5f9;
          margin: 0;
        }
        .profile-email {
          font-size: 13px;
          color: #94a3b8;
          margin: 2px 0 0;
        }
        .dropdown-divider {
          border: none;
          border-top: 1px solid rgba(255,255,255,.08);
          margin: 14px 0;
        }
        .logout-btn {
          width: 100%;
          padding: 8px 0;
          border: none;
          border-radius: 6px;
          background: transparent;
          color: #f87171;
          font-size: 14px;
          cursor: pointer;
          text-align: left;
          padding-left: 4px;
          transition: background .15s;
        }
        .logout-btn:hover { background: rgba(248,113,113,.08); }

        /* ── Main ── */
        .dashboard-main {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: calc(100vh - 65px);
          padding: 32px 24px;
        }
        .hero-section { max-width: 520px; text-align: center; }
        .hero-heading {
          font-size: 38px;
          font-weight: 700;
          letter-spacing: -0.5px;
          color: #fff;
          margin: 0 0 8px;
          line-height: 1.2;
        }
        .hero-sub {
          font-size: 16px;
          color: #94a3b8;
          margin: 0 0 36px;
        }

        /* ── Actions ── */
        .action-row {
          display: flex;
          gap: 12px;
          justify-content: center;
          flex-wrap: wrap;
        }
        .btn-create {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 12px 22px;
          border: none;
          border-radius: 8px;
          background: #3b82f6;
          color: #fff;
          font-size: 15px;
          font-weight: 500;
          cursor: pointer;
          transition: background .15s;
        }
        .btn-create:hover { background: #2563eb; }

        .join-group {
          display: flex;
          border: 1px solid rgba(255,255,255,.12);
          border-radius: 8px;
          overflow: hidden;
        }
        .join-input {
          width: 180px;
          padding: 12px 14px;
          border: none;
          background: rgba(255,255,255,.05);
          color: #e2e8f0;
          font-size: 15px;
          outline: none;
        }
        .join-input::placeholder { color: #64748b; }
        .join-input:focus {
          background: rgba(255,255,255,.08);
        }
        .btn-join {
          padding: 12px 20px;
          border: none;
          background: transparent;
          color: #3b82f6;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: background .15s;
        }
        .btn-join:hover { background: rgba(59,130,246,.1); }
        .btn-join:disabled {
          color: #475569;
          cursor: default;
        }
        .btn-join:disabled:hover { background: transparent; }

        @media (max-width: 540px) {
          .hero-heading { font-size: 28px; }
          .action-row { flex-direction: column; }
          .join-input { width: 100%; }
          .join-group { width: 100%; }
          .btn-create { width: 100%; justify-content: center; }
        }
      `}</style>
    </div>
  );
}