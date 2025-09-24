import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

// @mui material components
import Card from "@mui/material/Card";
import Switch from "@mui/material/Switch";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";

// Authentication layout components
import BasicLayout from "layouts/authentication/components/BasicLayout";

// --- IMPORT THE NOTIFICATION HOOK ---
import { useNotification } from "context/NotificationContext";

import bgImage from "assets/images/3409297.jpg";

function Basic() {
  const [rememberMe, setRememberMe] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [stepUpRequired, setStepUpRequired] = useState(false);
  const [stepUpToken, setStepUpToken] = useState("");
  const [otp, setOtp] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState("");
  // --- START: NEW FUNCTION (Cooldown Timer) ---
  useEffect(() => {
    let timer;
    if (cooldown > 0) {
      timer = setTimeout(() => setCooldown(cooldown - 1), 1000);
    }
    // This is a cleanup function that React runs to prevent memory leaks
    return () => clearTimeout(timer);
  }, [cooldown]);
  // --- END: NEW FUNCTION ---
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const handleSetRememberMe = () => setRememberMe(!rememberMe);

  // --- START: REPLACEMENT CODE ---
  const handleSignIn = async () => {
    setError("");
    if (!username || !password) {
      showNotification({
        color: "warning",
        icon: "warning",
        title: "Input Required",
        content: "Please enter both username and password.",
      });
      return;
    }
    try {
      // --- HTTPS FIX: Read the secure API URL from your .env file ---
      const apiUrl = process.env.REACT_APP_API_URL;
      const response = await fetch(`${apiUrl}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "An unknown error occurred.");
      }

      // --- NEW LOGIC: Check for OTP step ---
      if (data.stepUpRequired) {
        setStepUpRequired(true);
        setStepUpToken(data.stepUpToken);
        showNotification({
          color: "info",
          icon: "vpn_key",
          title: "Verification Required",
          content: "Please check the server console for your OTP.",
        });
      } else {
        localStorage.setItem("authToken", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        showNotification({
          color: "success",
          icon: "check",
          title: "Login Successful",
          content: `Welcome back, ${username}!`,
        });
        navigate("/dashboard");
      }
    } catch (err) {
      console.error("Login failed:", err);
      showNotification({
        color: "error",
        icon: "error",
        title: "Login Failed",
        content: err.message || "Please check your credentials.",
      });
    }
  };
  // --- END: REPLACEMENT CODE ---```

  // --- START: NEW FUNCTION ---
  const handleStepUpVerification = async () => {
    if (!otp) {
      showNotification({
        color: "warning",
        icon: "warning",
        title: "Input Required",
        content: "Please enter the One-Time Password.",
      });
      return;
    }
    try {
      const response = await fetch("http://localhost:5000/api/login/step-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stepUpToken, otp }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "OTP Verification Failed.");
      }
      localStorage.setItem("authToken", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      showNotification({
        color: "success",
        icon: "check",
        title: "Verification Successful",
        content: `Welcome, ${username}!`,
      });
      navigate("/dashboard");
    } catch (err) {
      console.error("OTP verification failed:", err);
      showNotification({
        color: "error",
        icon: "error",
        title: "Verification Failed",
        content: err.message,
      });
    }
  };
  // --- END: NEW FUNCTION ---

  // --- START: NEW FUNCTION (Resend OTP Handler) ---
  const handleResendOtp = async () => {
    if (cooldown > 0) return; // Don't do anything if on cooldown

    try {
      const response = await fetch("http://localhost:5000/api/login/resend-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stepUpToken }), // Send the same stepUpToken
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Failed to resend OTP.");
      }

      showNotification({
        color: "success",
        icon: "check",
        title: "OTP Resent",
        content: "A new OTP has been generated. Please check the console.",
      });

      setCooldown(60); // Start a 60-second cooldown timer
    } catch (err) {
      console.error("Resend OTP failed:", err);
      showNotification({
        color: "error",
        icon: "error",
        title: "Error",
        content: err.message,
      });
    }
  };
  // --- END: NEW FUNCTION ---

  return (
    <BasicLayout image={bgImage}>
      <Card>
        <MDBox
          variant="gradient"
          bgColor="info"
          borderRadius="lg"
          coloredShadow="info"
          mx={2}
          mt={-3}
          p={2}
          mb={1}
          textAlign="center"
        >
          <MDTypography variant="h4" fontWeight="medium" color="white" mt={1}>
            Sign in
          </MDTypography>
        </MDBox>
        <MDBox pt={4} pb={3} px={3}>
          {!stepUpRequired ? (
            // --- FORM 1: STANDARD LOGIN ---
            <MDBox component="form" role="form">
              <MDBox mb={2}>
                <MDInput
                  type="text"
                  label="Username"
                  fullWidth
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </MDBox>
              <MDBox mb={2}>
                <MDInput
                  type="password"
                  label="Password"
                  fullWidth
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </MDBox>
              <MDBox display="flex" alignItems="center" ml={-1}>
                <Switch checked={rememberMe} onChange={handleSetRememberMe} />
                <MDTypography
                  variant="button"
                  fontWeight="regular"
                  color="text"
                  onClick={handleSetRememberMe}
                  sx={{ cursor: "pointer", userSelect: "none", ml: -1 }}
                >
                  &nbsp;&nbsp;Remember me
                </MDTypography>
              </MDBox>
              <MDBox mt={4} mb={1}>
                <MDButton variant="gradient" color="info" fullWidth onClick={handleSignIn}>
                  sign in
                </MDButton>
              </MDBox>
            </MDBox>
          ) : (
            // --- FORM 2: OTP VERIFICATION ---
            <MDBox component="form" role="form">
              <MDTypography variant="h5" fontWeight="medium" color="info" mt={1}>
                Verification Required
              </MDTypography>
              <MDTypography display="block" variant="button" color="text" my={1}>
                Login from a new device detected. Please enter the OTP from the server console.
              </MDTypography>
              <MDBox mt={3} mb={2}>
                <MDInput
                  type="text"
                  label="One-Time Password"
                  fullWidth
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                />
              </MDBox>
              <MDBox mt={4} mb={1}>
                <MDButton
                  variant="gradient"
                  color="success"
                  fullWidth
                  onClick={handleStepUpVerification}
                >
                  Verify Identity
                </MDButton>
              </MDBox>
              <MDBox mt={2} textAlign="center">
                {cooldown > 0 ? (
                  <MDTypography variant="button" color="text">
                    Resend OTP in {cooldown}s
                  </MDTypography>
                ) : (
                  <MDTypography
                    component="a"
                    href="#"
                    variant="button"
                    color="info"
                    fontWeight="medium"
                    textGradient
                    onClick={(e) => {
                      e.preventDefault(); // Prevent page refresh
                      handleResendOtp();
                    }}
                  >
                    Resend OTP
                  </MDTypography>
                )}
              </MDBox>
            </MDBox>
          )}
        </MDBox>
      </Card>
    </BasicLayout>
  );
}

export default Basic;
