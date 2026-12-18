
import { useEffect, useState } from "react";
import "./App.css";

const API = "https://study-material-portal-api.onrender.com";

function EyeIcon({ visible }) {
  return visible ? (
    <svg viewBox="0 0 24 24" width="20" height="20"
      fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 3l18 18" />
      <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
      <path d="M9.9 5.2A11 11 0 0 1 12 5c5 0 9 5 9 7a9.5 9.5 0 0 1-2.1 3.1" />
      <path d="M6.2 6.2C3.6 7.8 3 11 3 12c0 2 4 7 9 7 1 0 2-.2 2.9-.6" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" width="20" height="20"
      fill="none" stroke="currentColor" strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round">
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function App() {
  const [page, setPage] = useState("home");
  const [role, setRole] = useState("student");
  const [user, setUser] = useState(null);
  const [token, setToken] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showRegisterPassword, setShowRegisterPassword] = useState(false);

  const [loginData, setLoginData] = useState({
    email: "",
    password: ""
  });

  const [registerData, setRegisterData] = useState({
    name: "",
    email: "",
    password: ""
  });

  const [materials, setMaterials] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("all");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [uploadData, setUploadData] = useState({
    title: "",
    subject: "",
    description: ""
  });

  const [selectedFile, setSelectedFile] = useState(null);

  const isAdmin = user?.role === "admin";

  useEffect(() => {
    if (page === "dashboard" && user && token) {
      fetchMaterials();
    }
  }, [page, user, token]);

  const fetchMaterials = async () => {
    try {
      const response = await fetch(`${API}/api/materials`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to load materials");
      }

      setMaterials(data.materials || []);
    } catch (error) {
      setMessage(error.message);
    }
  };

  const handleLoginChange = (e) => {
    setLoginData({
      ...loginData,
      [e.target.name]: e.target.value
    });
  };

  const handleRegisterChange = (e) => {
    setRegisterData({
      ...registerData,
      [e.target.name]: e.target.value
    });
  };

  const handleUploadChange = (e) => {
    setUploadData({
      ...uploadData,
      [e.target.name]: e.target.value
    });
  };

  // Student Registration
  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/api/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(registerData)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed");
      }

      setMessage("Registration successful! Please login.");

      setRegisterData({
        name: "",
        email: "",
        password: ""
      });

      setShowRegisterPassword(false);
      setPage("login");
      setRole("student");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Student and Admin Login
  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(`${API}/api/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          ...loginData,
          role
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Login failed");
      }

      setToken(data.token);
      setUser(data.user);

      setLoginData({
        email: "",
        password: ""
      });

      setShowPassword(false);
      setMessage("");
      setPage("dashboard");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Admin Upload Material
  const handleUpload = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!selectedFile) {
      setMessage("Please select a PDF file.");
      return;
    }

    if (selectedFile.type !== "application/pdf") {
      setMessage("Only PDF files are allowed.");
      return;
    }

    const formData = new FormData();

    formData.append("title", uploadData.title);
    formData.append("subject", uploadData.subject);
    formData.append("description", uploadData.description);
    formData.append("file", selectedFile);

    setLoading(true);

    try {
      const response = await fetch(`${API}/api/materials/upload`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Upload failed");
      }

      setMessage("Study material uploaded successfully!");

      setUploadData({
        title: "",
        subject: "",
        description: ""
      });

      setSelectedFile(null);

      const fileInput = document.getElementById("pdf-file");
      if (fileInput) fileInput.value = "";

      await fetchMaterials();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  // Admin Delete Material
  const handleDelete = async (materialId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this study material?"
    );

    if (!confirmed) return;

    setMessage("");

    try {
      const response = await fetch(
        `${API}/api/materials/${materialId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to delete material");
      }

      setMaterials((previous) =>
        previous.filter((material) => material._id !== materialId)
      );

      setMessage("Study material deleted successfully!");
    } catch (error) {
      setMessage(error.message);
    }
  };

  // Logout
  const handleLogout = () => {
    setUser(null);
    setToken("");
    setMaterials([]);
    setSearchTerm("");
    setSelectedSubject("all");
    setMessage("");
    setPage("home");
    setRole("student");
    setShowPassword(false);
    setShowRegisterPassword(false);
  };

  const openLogin = (selectedRole) => {
    setRole(selectedRole);
    setMessage("");
    setShowPassword(false);
    setPage("login");
  };

  // Profile Initials
  const getInitials = (name) => {
    if (!name) return "U";

    return name
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
  };

  // Unique Subjects
  const subjects = [
    ...new Set(
      materials
        .map((material) => material.subject)
        .filter(Boolean)
    )
  ].sort((a, b) => a.localeCompare(b));

  // Search and Filter
  const filteredMaterials = materials.filter((material) => {
    const search = searchTerm.trim().toLowerCase();

    const matchesSearch =
      !search ||
      material.title?.toLowerCase().includes(search) ||
      material.subject?.toLowerCase().includes(search) ||
      material.description?.toLowerCase().includes(search);

    const matchesSubject =
      selectedSubject === "all" ||
      material.subject === selectedSubject;

    return matchesSearch && matchesSubject;
  });

  const getFileUrl = (fileUrl) => {
    if (!fileUrl) return "#";

    return fileUrl.startsWith("http")
      ? fileUrl
      : `${API}${fileUrl}`;
  };

  return (
    <div className="app">

      {/* HOME PAGE */}
      {page === "home" && (
        <div className="home-page">
          <nav className="home-navbar">
            <div className="brand">
              <div className="brand-icon">S</div>
              <span>Study<span>Portal</span></span>
            </div>

            <div className="home-nav-links">
              <button
                className="nav-login"
                onClick={() => openLogin("student")}
              >
                Student Login
              </button>

              <button
                className="nav-admin"
                onClick={() => openLogin("admin")}
              >
                Admin Login
              </button>
            </div>
          </nav>

          <main className="hero">
            <div className="hero-content">
              <span className="hero-tag">YOUR LEARNING SPACE</span>

              <h1>
                Learn Better.
                <br />
                <span>Achieve More.</span>
              </h1>

              <p>
                Access your study materials anytime, anywhere.
                A simple and organized platform to make learning
                easier for every student.
              </p>

              <div className="hero-buttons">
                <button
                  className="primary-button"
                  onClick={() => openLogin("student")}
                >
                  Student Login <span>→</span>
                </button>

                <button
                  className="secondary-button"
                  onClick={() => {
                    setMessage("");
                    setPage("register");
                  }}
                >
                  Create Account
                </button>
              </div>

              <div className="hero-features">
                <div>
                  <span className="feature-icon">📚</span>
                  <span>Study Resources</span>
                </div>

                <div>
                  <span className="feature-icon">📄</span>
                  <span>PDF Materials</span>
                </div>

                <div>
                  <span className="feature-icon">🔒</span>
                  <span>Secure Login</span>
                </div>
              </div>
            </div>

            <div className="hero-visual">
              <div className="visual-circle"></div>

              <div className="visual-card">
                <div className="visual-card-top">
                  <div className="visual-logo">S</div>
                  <div>
                    <strong>Study Portal</strong>
                    <small>Your learning dashboard</small>
                  </div>
                </div>

                <div className="visual-book">📘</div>

                <h3>Knowledge starts here.</h3>

                <p>
                  Everything you need to study in one place.
                </p>

                <div className="visual-progress">
                  <span></span>
                </div>

                <small className="progress-label">
                  Keep learning every day
                </small>
              </div>

              <div className="floating-note note-one">📖 Learn</div>
              <div className="floating-note note-two">⭐ Grow</div>
            </div>
          </main>

          <footer className="home-footer">
            © {new Date().getFullYear()} Study Material Portal.
            All rights reserved.
          </footer>
        </div>
      )}

      {/* LOGIN PAGE */}
      {page === "login" && (
        <div className="auth-page">
          <button
            className="back-home"
            onClick={() => {
              setMessage("");
              setPage("home");
            }}
          >
            ← Back to Home
          </button>

          <div className="auth-card">
            <div className="auth-logo">S</div>

            <h2>Welcome Back!</h2>

            <p className="auth-subtitle">
              Login to continue to your Study Portal.
            </p>

            <div className="role-switch">
              <button
                className={role === "student" ? "role-active" : ""}
                onClick={() => {
                  setRole("student");
                  setMessage("");
                }}
              >
                Student
              </button>

              <button
                className={role === "admin" ? "role-active" : ""}
                onClick={() => {
                  setRole("admin");
                  setMessage("");
                }}
              >
                Admin
              </button>
            </div>

            <form onSubmit={handleLogin}>
              <label>Email Address</label>

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={loginData.email}
                onChange={handleLoginChange}
                required
              />

              <label>Password</label>

              <div className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Enter your password"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  required
                />

                <button
                  type="button"
                  className="eye-button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <EyeIcon visible={showPassword} />
                </button>
              </div>

              {message && (
                <div className="message-box">{message}</div>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading ? "Please wait..." : "Login to Portal"}
              </button>
            </form>

            {role === "student" && (
              <p className="auth-bottom">
                Don't have an account?{" "}
                <button
                  onClick={() => {
                    setMessage("");
                    setPage("register");
                  }}
                >
                  Register here
                </button>
              </p>
            )}
          </div>
        </div>
      )}

      {/* REGISTRATION PAGE */}
      {page === "register" && (
        <div className="auth-page">
          <button
            className="back-home"
            onClick={() => {
              setMessage("");
              setPage("home");
            }}
          >
            ← Back to Home
          </button>

          <div className="auth-card">
            <div className="auth-logo">S</div>

            <h2>Create Account</h2>

            <p className="auth-subtitle">
              Register as a student to get started.
            </p>

            <form onSubmit={handleRegister}>
              <label>Full Name</label>

              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                value={registerData.name}
                onChange={handleRegisterChange}
                required
              />

              <label>Email Address</label>

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={registerData.email}
                onChange={handleRegisterChange}
                required
              />

              <label>Password</label>

              <div className="password-field">
                <input
                  type={showRegisterPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={registerData.password}
                  onChange={handleRegisterChange}
                  required
                />

                <button
                  type="button"
                  className="eye-button"
                  onClick={() =>
                    setShowRegisterPassword((previous) => !previous)
                  }
                  aria-label={
                    showRegisterPassword ? "Hide password" : "Show password"
                  }
                >
                  <EyeIcon visible={showRegisterPassword} />
                </button>
              </div>

              {message && (
                <div className="message-box">{message}</div>
              )}

              <button
                type="submit"
                className="auth-submit"
                disabled={loading}
              >
                {loading ? "Please wait..." : "Create Account"}
              </button>
            </form>

            <p className="auth-bottom">
              Already have an account?{" "}
              <button
                onClick={() => {
                  setMessage("");
                  setPage("login");
                }}
              >
                Login here
              </button>
            </p>
          </div>
        </div>
      )}

      {/* DASHBOARD */}
      {page === "dashboard" && user && (
        <div className="dashboard-layout">
          <aside className="sidebar">
            <div className="sidebar-brand">
              <div className="brand-icon">S</div>
              <span>Study<span>Portal</span></span>
            </div>

            <div className="sidebar-label">MAIN MENU</div>

            <nav className="sidebar-nav">
              <a className="nav-item active" href="#overview">
                <span>▦</span> Dashboard
              </a>

              <a className="nav-item" href="#profile">
                <span>👤</span> My Profile
              </a>

              {isAdmin && (
                <a className="nav-item" href="#upload">
                  <span>＋</span> Upload Material
                </a>
              )}

              <a className="nav-item" href="#materials">
                <span>▤</span> Study Materials
              </a>
            </nav>

            <div className="sidebar-bottom">
              <div className="sidebar-user">
                <div className="user-avatar">
                  {getInitials(user.name)}
                </div>

                <div className="sidebar-user-info">
                  <strong>{user.name}</strong>
                  <small>{isAdmin ? "Administrator" : "Student"}</small>
                </div>
              </div>

              <button className="logout-button" onClick={handleLogout}>
                <span>↪</span> Logout
              </button>
            </div>
          </aside>

          <main className="dashboard-main">
            <header className="dashboard-topbar">
              <div>
                <span className="breadcrumb">Pages / Dashboard</span>
                <h2>Dashboard</h2>
              </div>

              <div className="topbar-user">
                <div className="topbar-avatar">
                  {getInitials(user.name)}
                </div>

                <div>
                  <strong>{user.name}</strong>
                  <small>{isAdmin ? "Admin" : "Student"}</small>
                </div>
              </div>
            </header>

            <section className="welcome-banner" id="overview">
              <div>
                <span className="welcome-small">STUDY MATERIAL PORTAL</span>

                <h1>Hello, {user.name.split(" ")[0]}! 👋</h1>

                <p>
                  {isAdmin
                    ? "Manage and share study materials with students."
                    : "Welcome back! Explore your study materials and keep learning."}
                </p>
              </div>

              <div className="welcome-decoration">📚</div>
            </section>

            {/* MY PROFILE */}
            <section
              className="content-panel"
              id="profile"
              style={{ marginBottom: "24px" }}
            >
              <div className="section-heading">
                <div>
                  <span className="panel-eyebrow">ACCOUNT DETAILS</span>
                  <h2>My Profile</h2>
                  <p>View your account information.</p>
                </div>

                <div className="panel-icon">👤</div>
              </div>

              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "20px",
                  flexWrap: "wrap",
                  marginTop: "20px"
                }}
              >
                <div
                  style={{
                    width: "75px",
                    height: "75px",
                    borderRadius: "50%",
                    background: "#2456a2",
                    color: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "25px",
                    fontWeight: "bold"
                  }}
                >
                  {getInitials(user.name)}
                </div>

                <div style={{ display: "grid", gap: "12px" }}>
                  <div><strong>Full Name:</strong> {user.name}</div>
                  <div><strong>Email Address:</strong> {user.email}</div>
                  <div>
                    <strong>Account Role:</strong>{" "}
                    {isAdmin ? "Administrator" : "Student"}
                  </div>
                  <div>
                    <strong>Account Status:</strong>{" "}
                    <span style={{ color: "#159765", fontWeight: "600" }}>
                      Active
                    </span>
                  </div>
                </div>
              </div>
            </section>

            {/* STATISTICS */}
            <section className="stats-grid">
              <div className="stat-card">
                <div className="stat-icon blue-icon">📚</div>
                <div>
                  <span>Total Materials</span>
                  <h2>{materials.length}</h2>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon purple-icon">📄</div>
                <div>
                  <span>PDF Resources</span>
                  <h2>{materials.length}</h2>
                </div>
              </div>

              <div className="stat-card">
                <div className="stat-icon green-icon">✓</div>
                <div>
                  <span>Account Status</span>
                  <h2 className="status-text">Active</h2>
                </div>
              </div>
            </section>

            {/* ADMIN UPLOAD */}
            {isAdmin && (
              <section className="content-panel upload-panel" id="upload">
                <div className="section-heading">
                  <div>
                    <span className="panel-eyebrow">ADMIN TOOLS</span>
                    <h2>Upload Study Material</h2>
                    <p>Add new PDF resources for students.</p>
                  </div>

                  <div className="panel-icon">⬆</div>
                </div>

                <form className="upload-form" onSubmit={handleUpload}>
                  <div className="form-row">
                    <div className="form-group">
                      <label>Material Title</label>
                      <input
                        type="text"
                        name="title"
                        placeholder="Enter material title"
                        value={uploadData.title}
                        onChange={handleUploadChange}
                        required
                      />
                    </div>

                    <div className="form-group">
                      <label>Subject</label>
                      <input
                        type="text"
                        name="subject"
                        placeholder="Enter subject name"
                        value={uploadData.subject}
                        onChange={handleUploadChange}
                        required
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label>Description</label>
                    <textarea
                      name="description"
                      placeholder="Write a short description (optional)"
                      value={uploadData.description}
                      onChange={handleUploadChange}
                      rows="3"
                    />
                  </div>

                  <div className="form-group">
                    <label>Choose PDF File</label>
                    <input
                      id="pdf-file"
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={(e) =>
                        setSelectedFile(e.target.files[0] || null)
                      }
                      required
                    />

                    <small className="input-help">
                      Only PDF files are allowed. Maximum size: 10 MB.
                    </small>
                  </div>

                  <button
                    type="submit"
                    className="upload-button"
                    disabled={loading}
                  >
                    {loading ? "Uploading..." : "＋ Upload Material"}
                  </button>
                </form>

                {message && (
                  <div className="message-box dashboard-message">
                    {message}
                  </div>
                )}
              </section>
            )}

            {/* STUDY MATERIALS */}
            <section className="content-panel materials-panel" id="materials">
              <div className="section-heading">
                <div>
                  <span className="panel-eyebrow">LEARNING RESOURCES</span>
                  <h2>Study Materials</h2>
                  <p>
                    {isAdmin
                      ? "View and manage all uploaded materials."
                      : "Browse and access your available study materials."}
                  </p>
                </div>

                <span className="material-count">
                  {filteredMaterials.length}{" "}
                  {filteredMaterials.length === 1 ? "File" : "Files"}
                </span>
              </div>

              {/* SEARCH AND FILTER */}
              <div
                className="materials-toolbar"
                style={{
                  display: "flex",
                  gap: "12px",
                  flexWrap: "wrap",
                  margin: "20px 0",
                  alignItems: "center"
                }}
              >
                <input
                  type="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by title, subject, or description..."
                  aria-label="Search study materials"
                  style={{
                    flex: "1 1 240px",
                    minWidth: "0",
                    padding: "12px 14px",
                    border: "1px solid #d7deea",
                    borderRadius: "10px",
                    fontSize: "14px",
                    outlineOffset: "2px"
                  }}
                />

                <select
                  value={selectedSubject}
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  aria-label="Filter by subject"
                  style={{
                    flex: "0 1 190px",
                    minWidth: "160px",
                    padding: "12px 14px",
                    border: "1px solid #d7deea",
                    borderRadius: "10px",
                    background: "#ffffff",
                    fontSize: "14px"
                  }}
                >
                  <option value="all">All Subjects</option>

                  {subjects.map((subject) => (
                    <option key={subject} value={subject}>
                      {subject}
                    </option>
                  ))}
                </select>

                {(searchTerm || selectedSubject !== "all") && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchTerm("");
                      setSelectedSubject("all");
                    }}
                    style={{
                      padding: "12px 16px",
                      border: "none",
                      borderRadius: "10px",
                      background: "#eaf0ff",
                      color: "#2456a2",
                      cursor: "pointer",
                      fontWeight: "600"
                    }}
                  >
                    Clear
                  </button>
                )}
              </div>

              {!isAdmin && message && (
                <div className="message-box dashboard-message">
                  {message}
                </div>
              )}

              {materials.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">📂</div>
                  <h3>No study materials yet</h3>
                  <p>
                    Study materials uploaded by the admin will appear here.
                  </p>
                </div>
              ) : filteredMaterials.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-icon">🔎</div>
                  <h3>No matching materials found</h3>
                  <p>
                    Try another search word or choose a different subject.
                  </p>
                </div>
              ) : (
                <div className="materials-grid">
                  {filteredMaterials.map((material) => (
                    <div className="material-card" key={material._id}>
                      <div className="material-card-top">
                        <div className="pdf-icon">PDF</div>
                        <span className="subject-tag">
                          {material.subject}
                        </span>
                      </div>

                      <h3>{material.title}</h3>

                      <p className="material-description">
                        {material.description || "Study material"}
                      </p>

                      <div className="material-meta">
                        <span>📄 PDF Document</span>
                        <span>
                          {material.createdAt
                            ? new Date(material.createdAt).toLocaleDateString()
                            : ""}
                        </span>
                      </div>

                      <div className="material-actions">
                        <a
                          className="view-button"
                          href={getFileUrl(material.fileUrl)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          View PDF ↗
                        </a>

                        <a
                          className="download-button"
                          href={getFileUrl(material.fileUrl)}
                          download
                          target="_blank"
                          rel="noreferrer"
                          aria-label="Download PDF"
                        >
                          ↓
                        </a>

                        {isAdmin && (
                          <button
                            className="delete-button"
                            onClick={() => handleDelete(material._id)}
                            title="Delete material"
                          >
                            🗑
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <footer className="dashboard-footer">
              © {new Date().getFullYear()} Study Material Portal
              <span>Made for better learning.</span>
            </footer>
          </main>
        </div>
      )}
    </div>
  );
}

export default App;
