import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  CButton,
  CForm,
  CFormInput,
  CAlert,
  CSpinner,
  CFormCheck,
} from "@coreui/react";
import CIcon from "@coreui/icons-react";
import {
  cilArrowRight,
  cilCamera,
  cilLockLocked,
  cilUser,
} from "@coreui/icons";
import userService from "../../../services/userService";
import permissionService from "../../../services/permissionService";
import logoImg from "../../../assets/images/avatars/10.png";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);

  React.useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      navigate("/");
    }
  }, [navigate]);

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError(null);
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const credentials = {
        email: formData.username,
        password: formData.password,
      };
      const response = await userService.login(credentials);

      // Fetch and store permissions
      if (response.data && response.data.user) {
        try {
          // Import permissionService dynamically if not at top, or just use the imported one if I add it.
          // I'll add the import statement at the top in a separate edit or assume it's there.
          // Wait, I need to add the import first or use it if available.
          // Looking at previous view_file, permissionService was NOT imported in Login.js.
          // So I will use the imported one.
          // Better to add the import line first, then this logic.
          // I'll assume I can add the import in a separate tool call or use `require` if really needed, but `import` is better.
          // Wait, I can only do contiguous edits.
          // I'll do the logic here using `permissionService` and then add the import at the top.

          const userId = response.data.user.id;
          const perms = await permissionService.getPermissionsByUserId(userId);

          // Extract allowed menu IDs.
          // Assuming perms is an array of objects like { nav_menuId: 1, ... }
          const allowedMenuIds = perms.map((p) => p.nav_menuId);
          localStorage.setItem("permissions", JSON.stringify(allowedMenuIds));
        } catch (permError) {
          console.error("Error fetching permissions:", permError);
          // Even if permissions fail, we might still want to let them in, or handle it?
          // For now, log it. defaulting to empty permissions might lock them out of everything except public routes.
          localStorage.setItem("permissions", JSON.stringify([]));
        }
      }

      navigate("/");
    } catch (err) {
      console.error("Login error:", err);
      setError(
        err.response?.data?.message ||
          "Login failed. Please check your credentials.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-layout">
        <aside className="login-brand-panel">
          <div className="login-brand">
            <img src={logoImg} alt="EBC" />
            <div>
              <span className="login-brand-name">EBC</span>
              <span className="login-brand-product">CAMERA STORES</span>
            </div>
          </div>

          <div className="login-brand-message">
            <h1>የካሜራ ንብረቶችዎን በአንድ ቦታ ያስተዳድሩ።</h1>
            <p>ወደ የካሜራ ማከማቻ እና ንብረት አስተዳደር ስርዓትዎ እንኳን ደህና መጡ።</p>
          </div>

          <div className="login-camera-art" aria-hidden="true">
            <div className="login-camera-ring login-camera-ring-outer">
              <div className="login-camera-ring login-camera-ring-inner">
                <CIcon icon={cilCamera} />
              </div>
            </div>
            <span className="login-camera-art-label">
              SECURE · ORGANIZED · READY
            </span>
          </div>
        </aside>

        <section className="login-form-panel">
          <div className="login-mobile-brand">
            <img src={logoImg} alt="EBC" />
            <span>
              EBC <small>CAMERA STORES</small>
            </span>
          </div>

          <div className="login-form-content">
            <div className="login-form-heading">
              <span className="login-form-kicker">ደህንነቱ የተጠበቀ መግቢያ</span>
              <h2>ይግቡ</h2>
              <p>ወደ አካውንትዎ ለመግባት ዝርዝሮችዎን ያስገቡ</p>
            </div>

            {error && (
              <CAlert color="danger" className="login-error" role="alert">
                {error === "Login failed. Please check your credentials."
                  ? "መግባት አልተቻለም። እባክዎ ኢሜይልዎን እና የይለፍ ቃልዎን ያረጋግጡ።"
                  : error}
              </CAlert>
            )}

            <CForm onSubmit={handleLogin} className="login-form">
              <div className="login-field">
                <label htmlFor="login-email">ኢሜይል</label>
                <div className="login-input-wrap">
                  <CIcon icon={cilUser} aria-hidden="true" />
                  <CFormInput
                    id="login-email"
                    type="email"
                    placeholder="ኢሜይልዎን ያስገቡ"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="login-field">
                <label htmlFor="login-password">የይለፍ ቃል</label>
                <div className="login-input-wrap">
                  <CIcon icon={cilLockLocked} aria-hidden="true" />
                  <CFormInput
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="የይለፍ ቃልዎን ያስገቡ"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    autoComplete="current-password"
                  />
                  <button
                    className="login-password-toggle"
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "የይለፍ ቃል ደብቅ" : "የይለፍ ቃል አሳይ"}
                  >
                    {showPassword ? "ደብቅ" : "አሳይ"}
                  </button>
                </div>
              </div>

              <div className="login-options">
                <CFormCheck id="keepSignedIn" label="አስታውሰኝ" />
              </div>

              <CButton
                className="login-submit"
                type="submit"
                disabled={loading}
              >
                <span>{loading ? "በመግባት ላይ..." : "ይግቡ"}</span>
                {loading ? (
                  <CSpinner size="sm" />
                ) : (
                  <CIcon icon={cilArrowRight} aria-hidden="true" />
                )}
              </CButton>
            </CForm>

            <p className="login-form-footer">የኢትዮጵያ ብሮድካስቲንግ ኮርፖሬሽን</p>
          </div>
        </section>
      </div>
    </main>
  );
};

export default Login;
