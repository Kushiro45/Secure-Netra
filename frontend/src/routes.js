/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================
* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

// --- MODIFIED IMPORTS: Removed Tables, Billing, Notifications, and Profile ---
import Dashboard from "layouts/dashboard";
import SignIn from "layouts/authentication/sign-in";
import SignUp from "layouts/authentication/sign-up";
import Security from "layouts/security";
import Analytics from "layouts/analytics";
import UserManagement from "layouts/usermanagement";
import Blocklist from "layouts/blocklist";
import ThreatLibrary from "layouts/threatlibrary";
import AttackSimulation from "layouts/attack-simulation";

// @mui icons
import Icon from "@mui/material/Icon";

// Custom components
import ProtectedRoute from "components/ProtectedRoute";

// --- IMPORT THE NEW CAMERA DETAIL COMPONENT ---
import CameraDetail from "layouts/cameradetail";

const routes = [
  {
    type: "protected",
    key: "protected-routes",
    element: <ProtectedRoute />,
    children: [
      {
        type: "collapse",
        name: "Dashboard",
        key: "dashboard",
        icon: <Icon fontSize="small">dashboard</Icon>,
        route: "/dashboard",
        component: <Dashboard />,
      },
      {
        type: "collapse",
        name: "Analytics",
        key: "analytics",
        icon: <Icon fontSize="small">analytics</Icon>,
        route: "/analytics",
        component: <Analytics />,
      },
      {
        type: "collapse",
        name: "Security Log",
        key: "security",
        icon: <Icon fontSize="small">security</Icon>,
        route: "/security",
        component: <Security />,
        roles: ["Operator", "Admin"],
      },
      {
        type: "collapse",
        name: "Attack Simulation",
        key: "attack-simulation",
        icon: <Icon fontSize="small">flare</Icon>,
        route: "/attack-simulation",
        component: <AttackSimulation />,
        roles: ["Operator", "Admin"],
      },
      {
        type: "collapse",
        name: "User Management",
        key: "user-management",
        icon: <Icon fontSize="small">people</Icon>,
        route: "/user-management",
        component: <UserManagement />,
        roles: ["Admin"],
      },
      {
        type: "collapse",
        name: "Blocklist Panel",
        key: "blocklist-panel",
        icon: <Icon fontSize="small">gpp_bad</Icon>,
        route: "/blocklist",
        component: <Blocklist />,
        roles: ["Admin"],
      },
      {
        type: "collapse",
        name: "Threat Library",
        key: "threat-library",
        icon: <Icon fontSize="small">school</Icon>,
        route: "/threat-library",
        component: <ThreatLibrary />,
        roles: ["Operator", "Admin"],
      },
      // --- ADDED THE NEW ROUTE FOR THE CAMERA DETAIL PAGE ---
      // This route does not appear in the sidebar navigation.
      {
        key: "camera-detail",
        route: "/camera/:id",
        component: <CameraDetail />,
      },
    ],
  },
  {
    type: "title",
    title: "Account Pages",
    key: "account-pages",
  },
  {
    type: "collapse",
    name: "Sign In",
    key: "sign-in",
    icon: <Icon fontSize="small">login</Icon>,
    route: "/authentication/sign-in",
    component: <SignIn />,
  },
  {
    type: "collapse",
    name: "Sign Up",
    key: "sign-up",
    icon: <Icon fontSize="small">assignment</Icon>,
    route: "/authentication/sign-up",
    component: <SignUp />,
  },
];

export default routes;
