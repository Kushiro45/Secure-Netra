/**
=========================================================
* Material Dashboard 2 React - v2.2.0
=========================================================
* The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.
*/

// --- MODIFIED IMPORTS: Removed Billing, Notifications, Profile, and Tables ---
import Dashboard from "layouts/dashboard";
import SignIn from "layouts/authentication/sign-in";
import SignUp from "layouts/authentication/sign-up";
import Security from "layouts/security";
import Analytics from "layouts/analytics"; // Analytics import is present
import UserManagement from "layouts/usermanagement";
import Blocklist from "layouts/blocklist";
import ThreatLibrary from "layouts/threatlibrary";
import AttackSimulation from "layouts/attack-simulation";

import Icon from "@mui/material/Icon";
import ProtectedRoute from "components/ProtectedRoute";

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
      // --- NEW ANALYTICS ROUTE ADDED HERE ---
      {
        type: "collapse",
        name: "Analytics",
        key: "analytics",
        icon: <Icon fontSize="small">analytics</Icon>,
        route: "/analytics",
        component: <Analytics />,
      },
      // --- END OF NEW ROUTE ---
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
