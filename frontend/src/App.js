// frontend/src/App.js

import { useState, useEffect, useMemo } from "react";

// react-router components
import { Routes, Route, Navigate, useLocation } from "react-router-dom";

// @mui material components
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import Icon from "@mui/material/Icon"; // This was in the original template, ensuring it's here if needed.

// Material Dashboard 2 React components
import MDBox from "components/MDBox"; // This was in the original template, ensuring it's here if needed.

// Material Dashboard 2 React example components
import Sidenav from "examples/Sidenav";

// Material Dashboard 2 React themes
import theme from "assets/theme";
import themeRTL from "assets/theme/theme-rtl";

// Material Dashboard 2 React Dark Mode themes
import themeDark from "assets/theme-dark";
import themeDarkRTL from "assets/theme-dark/theme-rtl";

// RTL plugins
import rtlPlugin from "stylis-plugin-rtl";
import { CacheProvider } from "@emotion/react";
import createCache from "@emotion/cache";

// Material Dashboard 2 React routes
import routes from "routes";

// Material Dashboard 2 React contexts
import { useMaterialUIController, setMiniSidenav } from "context";

// --- IMPORT THE NOTIFICATION PROVIDER ---
import { NotificationProvider } from "context/NotificationContext";

// --- MODIFICATION 1: IMPORT YOUR NEW LOGO ---
// Import your new rectangular logo and remove the old ones.
// Make sure the filename 'full-logo.png' matches your actual logo file.
import myFullLogo from "assets/images/logo.png";

export default function App() {
  const [controller, dispatch] = useMaterialUIController();
  const {
    miniSidenav,
    direction,
    layout,
    sidenavColor,
    transparentSidenav,
    whiteSidenav,
    darkMode,
  } = controller;
  const [onMouseEnter, setOnMouseEnter] = useState(false);
  const [rtlCache, setRtlCache] = useState(null);
  const { pathname } = useLocation();

  // Your custom logic for sidenav routes
  const sidenavRoutes = routes.find((route) => route.type === "protected")?.children || [];

  // Cache for the rtl
  useMemo(() => {
    const cacheRtl = createCache({
      key: "rtl",
      stylisPlugins: [rtlPlugin],
    });
    setRtlCache(cacheRtl);
  }, []);

  // Open sidenav when mouse enter on mini sidenav
  const handleOnMouseEnter = () => {
    if (miniSidenav && !onMouseEnter) {
      setMiniSidenav(dispatch, false);
      setOnMouseEnter(true);
    }
  };

  // Close sidenav when mouse leave mini sidenav
  const handleOnMouseLeave = () => {
    if (onMouseEnter) {
      setMiniSidenav(dispatch, true);
      setOnMouseEnter(false);
    }
  };

  // Setting the dir attribute for the body element
  useEffect(() => {
    document.body.setAttribute("dir", direction);
  }, [direction]);

  // Setting page scroll to 0 when changing the route
  useEffect(() => {
    document.documentElement.scrollTop = 0;
    document.scrollingElement.scrollTop = 0;
  }, [pathname]);

  const getRoutes = (allRoutes) =>
    allRoutes.map((route) => {
      if (route.collapse) {
        return getRoutes(route.collapse);
      }
      if (route.type === "protected" && route.children) {
        return (
          <Route element={route.element} key={route.key}>
            {getRoutes(route.children)}
          </Route>
        );
      }
      if (route.route) {
        return <Route exact path={route.route} element={route.component} key={route.key} />;
      }
      return null;
    });

  return direction === "rtl" ? (
    <CacheProvider value={rtlCache}>
      <ThemeProvider theme={darkMode ? themeDarkRTL : themeRTL}>
        {/* --- WRAP EVERYTHING WITH THE PROVIDER --- */}
        <NotificationProvider>
          <CssBaseline />
          {layout === "dashboard" && (
            <>
              {/* --- MODIFICATION 2: UPDATE SIDENAV PROPS (FOR RTL) --- */}
              <Sidenav
                color={sidenavColor}
                logo={myFullLogo} // Use the new 'logo' prop
                routes={sidenavRoutes}
                onMouseEnter={handleOnMouseEnter}
                onMouseLeave={handleOnMouseLeave}
              />
            </>
          )}
          <Routes>
            {getRoutes(routes)}
            <Route path="*" element={<Navigate to="/dashboard" />} />
          </Routes>
        </NotificationProvider>
      </ThemeProvider>
    </CacheProvider>
  ) : (
    <ThemeProvider theme={darkMode ? themeDark : theme}>
      {/* --- WRAP EVERYTHING WITH THE PROVIDER --- */}
      <NotificationProvider>
        <CssBaseline />
        {layout === "dashboard" && (
          <>
            {/* --- MODIFICATION 2: UPDATE SIDENAV PROPS (FOR LTR) --- */}
            <Sidenav
              color={sidenavColor}
              logo={myFullLogo} // Use the new 'logo' prop
              routes={sidenavRoutes}
              onMouseEnter={handleOnMouseEnter}
              onMouseLeave={handleOnMouseLeave}
            />
          </>
        )}
        <Routes>
          {getRoutes(routes)}
          <Route path="*" element={<Navigate to="/dashboard" />} />
        </Routes>
      </NotificationProvider>
    </ThemeProvider>
  );
}
