/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================
* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

import Dashboard from "layouts/dashboard";
import Tables from "layouts/tables";
import Billing from "layouts/billing";
import Notifications from "layouts/notifications";
import Profile from "layouts/profile";
import SignIn from "layouts/authentication/sign-in";
import SignUp from "layouts/authentication/sign-up";
import Security from "layouts/security";
import UserManagement from "layouts/usermanagement";
import Blocklist from "layouts/blocklist";
import ThreatLibrary from "layouts/threatlibrary";
import AttackSimulation from "layouts/attack-simulation";
import Icon from "@mui/material/Icon";
import ProtectedRoute from "components/ProtectedRoute";

// --- IMPORT THE NEW COMPONENT (we will create it in the next step) ---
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
        name: "Security Log",
        key: "security",
        icon: <Icon fontSize="small">security</Icon>,
        route: "/security",
        component: <Security />,
      },
      {
        type: "collapse",
        name: "Attack Simulation",
        key: "attack-simulation",
        icon: <Icon fontSize="small">flare</Icon>,
        route: "/attack-simulation",
        component: <AttackSimulation />,
      },
      {
        type: "collapse",
        name: "Tables",
        key: "tables",
        icon: <Icon fontSize="small">table_view</Icon>,
        route: "/tables",
        component: <Tables />,
      },
      {
        type: "collapse",
        name: "User Management",
        key: "user-management",
        icon: <Icon fontSize="small">people</Icon>,
        route: "/user-management",
        component: <UserManagement />,
      },
      {
        type: "collapse",
        name: "Blocklist Panel",
        key: "blocklist-panel",
        icon: <Icon fontSize="small">gpp_bad</Icon>,
        route: "/blocklist",
        component: <Blocklist />,
      },
      {
        type: "collapse",
        name: "Threat Library",
        key: "threat-library",
        icon: <Icon fontSize="small">school</Icon>,
        route: "/threat-library",
        component: <ThreatLibrary />,
      },
      {
        type: "collapse",
        name: "Billing",
        key: "billing",
        icon: <Icon fontSize="small">receipt_long</Icon>,
        route: "/billing",
        component: <Billing />,
      },
      {
        type: "collapse",
        name: "Notifications",
        key: "notifications",
        icon: <Icon fontSize="small">notifications</Icon>,
        route: "/notifications",
        component: <Notifications />,
      },
      {
        type: "collapse",
        name: "Profile",
        key: "profile",
        icon: <Icon fontSize="small">person</Icon>,
        route: "/profile",
        component: <Profile />,
      },
      // --- ADD THE NEW ROUTE OBJECT FOR THE CAMERA DETAIL PAGE HERE ---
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
