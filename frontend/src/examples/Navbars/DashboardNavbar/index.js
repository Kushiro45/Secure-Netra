// frontend/src/examples/Navbars/DashboardNavbar/index.js

import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import PropTypes from "prop-types";

// @mui material components
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Menu from "@mui/material/Menu";
import Icon from "@mui/material/Icon";
import MenuItem from "@mui/material/MenuItem";
import Badge from "@mui/material/Badge";
import Divider from "@mui/material/Divider";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Grid from "@mui/material/Grid";

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDInput from "components/MDInput";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";

// Material Dashboard 2 React example components
import Breadcrumbs from "examples/Breadcrumbs";

// Custom styles for DashboardNavbar
import {
  navbar,
  navbarContainer,
  navbarRow,
  navbarIconButton,
  navbarMobileMenu,
} from "examples/Navbars/DashboardNavbar/styles";

// Material Dashboard 2 React context
import {
  useMaterialUIController,
  setTransparentNavbar,
  setMiniSidenav,
  setDarkMode,
} from "context";

// Our global notification context
import { useNotification } from "context/NotificationContext";

function DashboardNavbar({ absolute, light, isMini }) {
  const [navbarType, setNavbarType] = useState();
  const [controller, dispatch] = useMaterialUIController();
  const { miniSidenav, transparentNavbar, fixedNavbar, darkMode } = controller;
  const [openMenu, setOpenMenu] = useState(false);
  const route = useLocation().pathname.split("/").slice(1);
  const navigate = useNavigate();

  const { securityAlerts, securityAlertCount, clearSecurityAlerts, dismissSecurityAlert } =
    useNotification();
  const [openNotificationMenu, setOpenNotificationMenu] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const isDetailDialogOpen = Boolean(selectedAlert);

  const [isTranslated, setIsTranslated] = useState(false);

  const triggerGoogleTranslate = (lang) => {
    const selectElement = document.querySelector(".goog-te-combo");
    if (selectElement) {
      selectElement.value = lang;
      selectElement.dispatchEvent(new Event("change"));
    } else {
      console.error("Google Translate dropdown not found.");
    }
  };

  const handleToggleTranslate = () => {
    if (isTranslated) {
      triggerGoogleTranslate("en");
      setTimeout(() => {
        window.location.reload();
      }, 500);
    } else {
      triggerGoogleTranslate("hi");
      setIsTranslated(true);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    navigate("/authentication/sign-in");
  };

  useEffect(() => {
    if (fixedNavbar) {
      setNavbarType("sticky");
    } else {
      setNavbarType("static");
    }
    function handleTransparentNavbar() {
      setTransparentNavbar(dispatch, (fixedNavbar && window.scrollY === 0) || !fixedNavbar);
    }
    window.addEventListener("scroll", handleTransparentNavbar);
    handleTransparentNavbar();
    return () => window.removeEventListener("scroll", handleTransparentNavbar);
  }, [dispatch, fixedNavbar]);

  const handleMiniSidenav = () => setMiniSidenav(dispatch, !miniSidenav);
  const handleOpenMenu = (event) => setOpenMenu(event.currentTarget);
  const handleCloseMenu = () => setOpenMenu(false);
  const handleDarkModeToggle = () => setDarkMode(dispatch, !darkMode);

  const handleOpenNotificationMenu = (event) => setOpenNotificationMenu(event.currentTarget);
  const handleCloseNotificationMenu = () => setOpenNotificationMenu(false);

  const handleClearAll = () => {
    clearSecurityAlerts();
    handleCloseNotificationMenu();
  };

  const handleNotificationClick = (alert) => {
    setSelectedAlert(alert);
    handleCloseNotificationMenu();
  };

  const handleDismissClick = (event, alertId) => {
    event.stopPropagation();
    dismissSecurityAlert(alertId);
  };

  const handleCloseDetailDialog = () => {
    setSelectedAlert(null);
  };

  const renderNotificationMenu = () => (
    <Menu
      anchorEl={openNotificationMenu}
      open={Boolean(openNotificationMenu)}
      onClose={handleCloseNotificationMenu}
      sx={{ mt: 2 }}
    >
      {securityAlerts.length > 0 ? (
        securityAlerts.map((alert) => (
          <MenuItem key={alert.id} onClick={() => handleNotificationClick(alert)}>
            <MDBox display="flex" justifyContent="space-between" alignItems="center" width="100%">
              <MDBox display="flex" alignItems="center">
                <Icon sx={{ color: ({ palette: { error } }) => error.main, mr: 2 }}>warning</Icon>
                <MDTypography variant="button" fontWeight="regular">
                  Failed Login: {alert.details?.attemptedUsername || "Unknown"}
                </MDTypography>
              </MDBox>
              <IconButton
                size="small"
                onClick={(e) => handleDismissClick(e, alert.id)}
                sx={{ ml: 2, p: 0.5 }}
              >
                <Icon fontSize="small">close</Icon>
              </IconButton>
            </MDBox>
          </MenuItem>
        ))
      ) : (
        <MDBox p={2}>
          <MDTypography variant="body2" color="textSecondary">
            No new security notifications.
          </MDTypography>
        </MDBox>
      )}
      {securityAlerts.length > 0 && (
        <>
          <Divider sx={{ margin: "0.5rem 0" }} />
          <MDBox display="flex" justifyContent="center" p={1}>
            <MDButton onClick={handleClearAll} size="small" color="info">
              Clear All
            </MDButton>
          </MDBox>
        </>
      )}
    </Menu>
  );

  const iconsStyle = ({ palette: { dark, white, text }, functions: { rgba } }) => ({
    color: () => {
      let colorValue = light || darkMode ? white.main : dark.main;
      if (transparentNavbar) {
        colorValue = darkMode ? rgba(text.main, 0.6) : text.main;
      }
      return colorValue;
    },
  });

  return (
    <>
      <AppBar
        position={absolute ? "absolute" : navbarType}
        color="inherit"
        sx={(theme) => navbar(theme, { transparentNavbar, absolute, light, darkMode })}
      >
        <Toolbar sx={(theme) => navbarContainer(theme)}>
          <MDBox color="inherit" mb={{ xs: 1, md: 0 }} sx={(theme) => navbarRow(theme, { isMini })}>
            <Breadcrumbs icon="home" title={route[route.length - 1]} route={route} light={light} />
          </MDBox>
          {isMini ? null : (
            <MDBox sx={(theme) => navbarRow(theme, { isMini })}>
              <MDBox pr={1}>
                <MDInput label="Search here" />
              </MDBox>
              <MDBox color={light ? "white" : "inherit"} display="flex" alignItems="center">
                <IconButton
                  sx={navbarIconButton}
                  size="small"
                  disableRipple
                  onClick={handleOpenMenu}
                >
                  <Icon sx={iconsStyle}>account_circle</Icon>
                </IconButton>
                <Menu
                  anchorEl={openMenu}
                  open={Boolean(openMenu)}
                  onClose={handleCloseMenu}
                  anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                  transformOrigin={{ vertical: "top", horizontal: "right" }}
                >
                  <MenuItem onClick={handleLogout}>
                    <Icon>logout</Icon>
                    <MDBox ml={1}>Logout</MDBox>
                  </MenuItem>
                </Menu>
                <IconButton
                  size="small"
                  disableRipple
                  color="inherit"
                  sx={navbarMobileMenu}
                  onClick={handleMiniSidenav}
                >
                  <Icon sx={iconsStyle} fontSize="medium">
                    {miniSidenav ? "menu_open" : "menu"}
                  </Icon>
                </IconButton>
                <IconButton
                  size="small"
                  disableRipple
                  color="inherit"
                  sx={navbarIconButton}
                  onClick={handleDarkModeToggle}
                >
                  <Icon sx={iconsStyle}>{darkMode ? "light_mode" : "dark_mode"}</Icon>
                </IconButton>

                {/* ========= THEMED TRANSLATE BUTTON START ========= */}
                <MDButton
                  className="notranslate"
                  variant="outlined"
                  size="small"
                  color={darkMode ? "white" : "dark"}
                  onClick={handleToggleTranslate}
                  sx={{ textTransform: "none", mr: 1 }}
                >
                  {isTranslated ? "English" : "हिन्दी"}
                </MDButton>
                {/* ========= THEMED TRANSLATE BUTTON END ========= */}

                <IconButton
                  size="small"
                  disableRipple
                  color="inherit"
                  sx={navbarIconButton}
                  onClick={handleOpenNotificationMenu}
                >
                  <Badge
                    badgeContent={securityAlertCount}
                    color="error"
                    variant="gradient"
                    overlap="circular"
                  >
                    <Icon sx={iconsStyle}>notifications</Icon>
                  </Badge>
                </IconButton>
                {renderNotificationMenu()}
              </MDBox>
            </MDBox>
          )}
        </Toolbar>
      </AppBar>
      <Dialog open={isDetailDialogOpen} onClose={handleCloseDetailDialog} fullWidth maxWidth="sm">
        <DialogTitle>
          <MDBox display="flex" alignItems="center">
            <Icon color="error" sx={{ mr: 1 }}>
              report_problem
            </Icon>
            <MDTypography variant="h6">Security Alert Details</MDTypography>
          </MDBox>
        </DialogTitle>
        <DialogContent dividers>
          {selectedAlert && (
            <Grid container spacing={2}>
              <Grid item xs={4}>
                <MDTypography variant="button" fontWeight="bold">
                  Event Type:
                </MDTypography>
              </Grid>
              <Grid item xs={8}>
                <MDTypography variant="body2">{selectedAlert.type}</MDTypography>
              </Grid>
              <Grid item xs={4}>
                <MDTypography variant="button" fontWeight="bold">
                  Timestamp:
                </MDTypography>
              </Grid>
              <Grid item xs={8}>
                <MDTypography variant="body2">
                  {new Date(selectedAlert.timestamp).toLocaleString()}
                </MDTypography>
              </Grid>
              <Grid item xs={4}>
                <MDTypography variant="button" fontWeight="bold">
                  Source IP:
                </MDTypography>
              </Grid>
              <Grid item xs={8}>
                <MDTypography variant="body2">{selectedAlert.sourceIp}</MDTypography>
              </Grid>
              <Grid item xs={4}>
                <MDTypography variant="button" fontWeight="bold">
                  Username Tried:
                </MDTypography>
              </Grid>
              <Grid item xs={8}>
                <MDTypography variant="body2">
                  {selectedAlert.details?.attemptedUsername || "Not provided"}
                </MDTypography>
              </Grid>
              <Grid item xs={4}>
                <MDTypography variant="button" fontWeight="bold">
                  Threat Level:
                </MDTypography>
              </Grid>
              <Grid item xs={8}>
                <MDTypography
                  variant="body2"
                  color={selectedAlert.threatLevel === "High" ? "error" : "warning"}
                >
                  {selectedAlert.threatLevel}
                </MDTypography>
              </Grid>
            </Grid>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDetailDialog}>Close</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

DashboardNavbar.defaultProps = {
  absolute: false,
  light: false,
  isMini: false,
};

DashboardNavbar.propTypes = {
  absolute: PropTypes.bool,
  light: PropTypes.bool,
  isMini: PropTypes.bool,
};

export default DashboardNavbar;
