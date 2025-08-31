// frontend/src/layouts/authentication/sign-in/index.js

import { useState } from "react";
import { useNavigate } from "react-router-dom";

// @mui material components
import Card from "@mui/material/Card";
import Switch from "@mui/material/Switch";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDInput from "components/MDInput";
import MDButton from "components/MDButton";
// MDAlert is no longer needed for login errors

// Authentication layout components
import BasicLayout from "layouts/authentication/components/BasicLayout";

// --- IMPORT THE NOTIFICATION HOOK ---
import { useNotification } from "context/NotificationContext";

import bgImage from "assets/images/3409297.jpg";

function Basic() {
  const [rememberMe, setRememberMe] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(""); // We can keep this for other non-login errors if needed
  const navigate = useNavigate();
  // --- GET THE showNotification FUNCTION FROM OUR CONTEXT ---
  const { showNotification } = useNotification();
  const handleSetRememberMe = () => setRememberMe(!rememberMe);

  const handleSignIn = async () => {
    setError("");
    if (!username || !password) {
      // For simple validation, we can use the popup as well
      showNotification({
        color: "warning",
        icon: "warning",
        title: "Input Required",
        content: "Please enter both username and password.",
      });
      return;
    }
    try {
      const response = await fetch("http://localhost:5000/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "An unknown error occurred.");
      }
      localStorage.setItem("authToken", data.token);

      // --- TRIGGER SUCCESS NOTIFICATION ---
      showNotification({
        color: "success",
        icon: "check",
        title: "Login Successful",
        content: `Welcome back, ${username}! Redirecting to dashboard...`,
      });

      navigate("/dashboard");
    } catch (err) {
      console.error("Login failed:", err);
      // We no longer set the inline error, we use the popup
      // setError(err.message);

      // --- TRIGGER ERROR NOTIFICATION ---
      showNotification({
        color: "error",
        icon: "error",
        title: "Login Failed",
        content: err.message || "Please check your credentials.",
      });
    }
  };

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
          <MDBox component="form" role="form">
            {/* The old MDAlert for showing login errors is removed */}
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
        </MDBox>
      </Card>
    </BasicLayout>
  );
}

export default Basic;
