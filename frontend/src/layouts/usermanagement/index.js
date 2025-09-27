// frontend/src/layouts/usermanagement/index.js

import React, { useState, useEffect, useMemo, useCallback } from "react";
import apiClient from "apiClient";
import Grid from "@mui/material/Grid";
import Card from "@mui/material/Card";
import Icon from "@mui/material/Icon";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import DialogContent from "@mui/material/DialogContent";
import DialogTitle from "@mui/material/DialogTitle";
import TextField from "@mui/material/TextField";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import InputLabel from "@mui/material/InputLabel";
import FormControl from "@mui/material/FormControl";
import CircularProgress from "@mui/material/CircularProgress";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemText from "@mui/material/ListItemText";
import Divider from "@mui/material/Divider";
import Tooltip from "@mui/material/Tooltip";
import ComplexStatisticsCard from "examples/Cards/StatisticsCards/ComplexStatisticsCard";
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import MDSnackbar from "components/MDSnackbar";
import MDInput from "components/MDInput";
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import DataTable from "examples/Tables/DataTable";
import usersTableData from "layouts/usermanagement/data/usersTableData";

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [addUserModalOpen, setAddUserModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({ username: "", email: "", password: "", role: "Viewer" });
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [snackbar, setSnackbar] = useState({ open: false, color: "success", message: "" });
  const [logsModalOpen, setLogsModalOpen] = useState(false);
  const [userLogs, setUserLogs] = useState([]);
  const [isLoadingLogs, setIsLoadingLogs] = useState(false);
  const [roleModalOpen, setRoleModalOpen] = useState(false);
  const [retypeNewPassword, setRetypeNewPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [newRole, setNewRole] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [isExporting, setIsExporting] = useState(false);

  const showSnackbar = (message, color) => {
    setSnackbar({ open: true, color, message, key: new Date().getTime() });
  };

  const handleExportLogs = async () => {
    setIsExporting(true);
    showSnackbar("Preparing log export...", "info");

    try {
      const allLogs = await apiClient("/api/logs/all-user-logs");

      if (!allLogs || allLogs.length === 0) {
        showSnackbar("No user activity logs to export.", "warning");
        return;
      }

      const headers = ["Username", "Timestamp", "Action", "Details"];
      const escapeCsvCell = (cell) => `"${String(cell).replace(/"/g, '""')}"`;

      const csvRows = allLogs.map((log) =>
        [
          escapeCsvCell(log.username),
          escapeCsvCell(new Date(log.timestamp).toLocaleString()),
          escapeCsvCell(log.action),
          escapeCsvCell(JSON.stringify(log.details)),
        ].join(",")
      );

      const csvString = [headers.join(","), ...csvRows].join("\n");
      const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `user_activity_logs_${new Date().toISOString().split("T")[0]}.csv`
      );
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Failed to export logs:", error);
      showSnackbar("Error preparing export.", "error");
    } finally {
      setIsExporting(false);
    }
  };

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });
  const handleOpenAddUserModal = () => setAddUserModalOpen(true);
  const handleCloseAddUserModal = () => setAddUserModalOpen(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewUser((prev) => ({ ...prev, [name]: value }));
  };

  const fetchUsers = useCallback(async () => {
    try {
      const data = await apiClient("/api/users");
      setUsers(data);
    } catch (error) {
      console.error("Error fetching users:", error);
    }
  }, []);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleAddUser = async () => {
    try {
      const addedUser = await apiClient("/api/users", {
        method: "POST",
        body: JSON.stringify(newUser),
      });
      setUsers((prevUsers) => [...prevUsers, addedUser]);
      showSnackbar(`User "${addedUser.username}" added successfully.`, "success");
      handleCloseAddUserModal();
    } catch (error) {
      console.error("Error adding user:", error);
      showSnackbar("Failed to add user.", "error");
    }
  };

  const handleDeleteUser = async (userId, username) => {
    if (!window.confirm(`Are you sure you want to delete the user "${username}"?`)) {
      return;
    }
    try {
      await apiClient(`/api/users/${userId}`, {
        method: "DELETE",
      });
      setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
      showSnackbar(`User "${username}" deleted successfully.`, "success");
    } catch (error) {
      console.error("Error deleting user:", error);
      showSnackbar("Failed to delete user.", "error");
    }
  };

  const handleOpenResetModal = (user) => {
    setSelectedUser(user);
    setResetModalOpen(true);
  };

  const handleCloseResetModal = () => {
    setResetModalOpen(false);
    setSelectedUser(null);
    setNewPassword("");
    setRetypeNewPassword("");
    setPasswordError("");
  };

  const handlePasswordResetSubmit = async () => {
    if (newPassword !== retypeNewPassword || !newPassword) {
      setPasswordError("Passwords do not match or are empty.");
      return;
    }

    setPasswordError("");
    try {
      await apiClient(`/api/users/${selectedUser.id}/reset-password`, {
        method: "PUT",
        body: JSON.stringify({ newPassword }),
      });
      showSnackbar(`Password for ${selectedUser.username} has been reset successfully.`, "success");
      handleCloseResetModal();
    } catch (error) {
      console.error("Error resetting password:", error);
      showSnackbar("Failed to reset password.", "error");
    }
  };

  const handleOpenLogsModal = async (user) => {
    setSelectedUser(user);
    setLogsModalOpen(true);
    setIsLoadingLogs(true);
    try {
      const data = await apiClient(`/api/users/${user.id}/logs`);
      setUserLogs(data);
    } catch (error) {
      console.error("Error fetching user logs:", error);
      setUserLogs([]);
    } finally {
      setIsLoadingLogs(false);
    }
  };

  const handleCloseLogsModal = () => {
    setLogsModalOpen(false);
    setSelectedUser(null);
    setUserLogs([]);
  };

  const handleOpenRoleModal = (user) => {
    setSelectedUser(user);
    setNewRole(user.role);
    setRoleModalOpen(true);
  };

  const handleCloseRoleModal = () => {
    setRoleModalOpen(false);
    setSelectedUser(null);
    setNewRole("");
  };

  const handleRoleChangeSubmit = async () => {
    if (!selectedUser || !newRole) return;
    try {
      const updatedUser = await apiClient(`/api/users/${selectedUser.id}/role`, {
        method: "PUT",
        body: JSON.stringify({ newRole }),
      });
      setUsers((prevUsers) =>
        prevUsers.map((user) => (user.id === updatedUser.id ? updatedUser : user))
      );
      showSnackbar(`Role for ${updatedUser.username}" changed to ${updatedUser.role}.`, "success");
      handleCloseRoleModal();
    } catch (error) {
      console.error("Error changing role:", error);
      showSnackbar(error.message, "error");
    }
  };

  const userStats = useMemo(() => {
    const totalUsers = users.length;
    const activeUsers = users.filter((user) => user.status === "active").length;
    const adminUsers = users.filter((user) => user.role === "Admin").length;
    return { totalUsers, activeUsers, adminUsers };
  }, [users]);

  const filteredUsers = useMemo(() => {
    let usersToFilter = [...users];
    if (searchQuery) {
      usersToFilter = usersToFilter.filter(
        (user) =>
          user.username.toLowerCase().includes(searchQuery.toLowerCase()) ||
          (user.email && user.email.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    if (roleFilter !== "All") {
      usersToFilter = usersToFilter.filter((user) => user.role === roleFilter);
    }
    if (statusFilter !== "All") {
      usersToFilter = usersToFilter.filter((user) => user.status === statusFilter.toLowerCase());
    }
    return usersToFilter;
  }, [users, searchQuery, roleFilter, statusFilter]);

  const { columns, rows } = useMemo(
    () =>
      usersTableData(
        filteredUsers,
        handleDeleteUser,
        handleOpenResetModal,
        handleOpenLogsModal,
        handleOpenRoleModal,
        fetchUsers
      ),
    [filteredUsers, fetchUsers]
  );

  useEffect(() => {
    if (newPassword && retypeNewPassword && newPassword !== retypeNewPassword) {
      setPasswordError("Passwords do not match.");
    } else {
      setPasswordError("");
    }
  }, [newPassword, retypeNewPassword]);

  return (
    <DashboardLayout>
      <DashboardNavbar />
      <MDBox pt={6} pb={3}>
        <Grid container spacing={3} mb={3}>
          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="dark"
                icon="people"
                title="Total Users"
                count={userStats.totalUsers}
                percentage={{
                  color: "secondary",
                  label: "All registered user accounts",
                }}
              />
            </MDBox>
          </Grid>
          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="success"
                icon="check_circle"
                title="Active Accounts"
                count={`${userStats.activeUsers} / ${userStats.totalUsers}`}
                percentage={{
                  color: "secondary",
                  label: "Accounts enabled for login",
                }}
              />
            </MDBox>
          </Grid>
          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="error"
                icon="admin_panel_settings"
                title="Admin Accounts"
                count={userStats.adminUsers}
                percentage={{
                  color: "secondary",
                  label: "Privileged user accounts",
                }}
              />
            </MDBox>
          </Grid>
          <Grid item xs={12} md={6} lg={3}>
            <MDBox mb={1.5}>
              <ComplexStatisticsCard
                color="info"
                icon="visibility"
                title="Viewer Accounts"
                count={userStats.totalUsers - userStats.adminUsers}
                percentage={{
                  color: "secondary",
                  label: "Standard access accounts",
                }}
              />
            </MDBox>
          </Grid>
        </Grid>

        <Grid container spacing={6}>
          <Grid item xs={12}>
            <Card>
              <MDBox
                mx={2}
                mt={-3}
                py={3}
                px={2}
                variant="gradient"
                bgColor="info"
                borderRadius="lg"
                coloredShadow="info"
                display="flex"
                justifyContent="space-between"
                alignItems="center"
              >
                <MDTypography variant="h6" color="white">
                  Users Table
                </MDTypography>
                <MDButton variant="gradient" color="dark" onClick={handleOpenAddUserModal}>
                  <Icon sx={{ fontWeight: "bold" }}>add</Icon>
                  {" Add New User"}
                </MDButton>
              </MDBox>

              <MDBox p={3} lineHeight={1}>
                <MDBox display="flex" justifyContent="space-between" alignItems="center">
                  <MDBox width="12rem">
                    <MDInput
                      placeholder="Search by name or email..."
                      variant="standard"
                      fullWidth
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                    />
                  </MDBox>
                  <MDBox display="flex" alignItems="center">
                    <FormControl size="small" sx={{ minWidth: 120, mr: 2 }}>
                      <InputLabel id="role-filter-label">Role</InputLabel>
                      <Select
                        labelId="role-filter-label"
                        label="Role"
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        sx={{ height: "2.5rem" }}
                      >
                        <MenuItem value="All">All Roles</MenuItem>
                        <MenuItem value="Admin">Admin</MenuItem>
                        <MenuItem value="Operator">Operator</MenuItem>
                        <MenuItem value="Viewer">Viewer</MenuItem>
                      </Select>
                    </FormControl>
                    <FormControl size="small" sx={{ minWidth: 120, mr: 2 }}>
                      <InputLabel id="status-filter-label">Status</InputLabel>
                      <Select
                        labelId="status-filter-label"
                        label="Status"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        sx={{ height: "2.5rem" }}
                      >
                        <MenuItem value="All">All Statuses</MenuItem>
                        <MenuItem value="Active">Active</MenuItem>
                        <MenuItem value="Inactive">Inactive</MenuItem>
                      </Select>
                    </FormControl>
                    <Tooltip title="Export All User Logs">
                      <span>
                        <MDButton
                          variant="outlined"
                          color="secondary"
                          size="small"
                          iconOnly
                          onClick={handleExportLogs}
                          disabled={isExporting}
                        >
                          <Icon>{isExporting ? "hourglass_top" : "download"}</Icon>
                        </MDButton>
                      </span>
                    </Tooltip>
                  </MDBox>
                </MDBox>
              </MDBox>

              <MDBox pt={0}>
                <DataTable
                  table={{ columns, rows }}
                  isSorted={false}
                  entriesPerPage={false}
                  showTotalEntries={false}
                  noEndBorder
                  canSearch={false}
                />
              </MDBox>
            </Card>
          </Grid>
        </Grid>
      </MDBox>
      <Footer />

      <Dialog open={addUserModalOpen} onClose={handleCloseAddUserModal}>
        <DialogTitle>Add New User</DialogTitle>
        <DialogContent>
          <MDBox component="form" role="form" mt={2}>
            <MDBox mb={2}>
              <TextField
                name="username"
                label="Username"
                variant="outlined"
                fullWidth
                onChange={handleInputChange}
                autoFocus
              />
            </MDBox>
            <MDBox mb={2}>
              <TextField
                name="email"
                label="Email"
                type="email"
                variant="outlined"
                fullWidth
                onChange={handleInputChange}
              />
            </MDBox>
            <MDBox mb={2}>
              <TextField
                name="password"
                label="Password"
                type="password"
                variant="outlined"
                fullWidth
                onChange={handleInputChange}
              />
            </MDBox>
            <MDBox mb={2}>
              <FormControl fullWidth variant="outlined" sx={{ minHeight: "56px" }}>
                <InputLabel id="role-label">Role</InputLabel>
                <Select
                  labelId="role-label"
                  id="role"
                  name="role"
                  value={newUser.role}
                  onChange={handleInputChange}
                  label="Role"
                  size="medium"
                  sx={{ height: "56px" }}
                >
                  <MenuItem value="Admin">Admin</MenuItem>
                  <MenuItem value="Operator">Operator</MenuItem>
                  <MenuItem value="Viewer">Viewer</MenuItem>
                </Select>
              </FormControl>
            </MDBox>
          </MDBox>
        </DialogContent>
        <DialogActions>
          <MDButton onClick={handleCloseAddUserModal} color="secondary">
            Cancel
          </MDButton>
          <MDButton onClick={handleAddUser} color="info">
            Add User
          </MDButton>
        </DialogActions>
      </Dialog>
      <Dialog open={resetModalOpen} onClose={handleCloseResetModal}>
        <DialogTitle>Reset Password for {selectedUser?.username}</DialogTitle>
        <DialogContent>
          <MDBox component="form" role="form" mt={2}>
            <MDBox mb={2}>
              <TextField
                name="newPassword"
                label="New Password"
                type="password"
                variant="outlined"
                fullWidth
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                autoFocus
              />
            </MDBox>
            <MDBox mb={2}>
              <TextField
                name="retypeNewPassword"
                label="Retype New Password"
                type="password"
                variant="outlined"
                fullWidth
                value={retypeNewPassword}
                onChange={(e) => setRetypeNewPassword(e.target.value)}
                error={Boolean(passwordError)}
                helperText={passwordError}
              />
            </MDBox>
          </MDBox>
        </DialogContent>
        <DialogActions>
          <MDButton onClick={handleCloseResetModal} color="secondary">
            Cancel
          </MDButton>
          <MDButton
            onClick={handlePasswordResetSubmit}
            color="info"
            disabled={!newPassword || !retypeNewPassword || newPassword !== retypeNewPassword}
          >
            Reset Password
          </MDButton>
        </DialogActions>
      </Dialog>
      <Dialog open={logsModalOpen} onClose={handleCloseLogsModal} fullWidth maxWidth="md">
        <DialogTitle>Activity Logs for {selectedUser?.username}</DialogTitle>
        <DialogContent dividers>
          {isLoadingLogs ? (
            <MDBox display="flex" justifyContent="center" py={5}>
              <CircularProgress color="info" />
            </MDBox>
          ) : (
            <List>
              {userLogs.length > 0 ? (
                userLogs.map((log, index) => (
                  <React.Fragment key={log.id}>
                    <ListItem>
                      <ListItemText
                        primary={
                          <MDTypography variant="body2" fontWeight="medium">
                            {log.action}
                          </MDTypography>
                        }
                        secondary={
                          <>
                            <MDTypography variant="caption" color="text">
                              {new Date(log.timestamp).toLocaleString()}
                            </MDTypography>
                            <MDTypography variant="caption" color="text" display="block">
                              Details: {JSON.stringify(log.details)}
                            </MDTypography>
                          </>
                        }
                      />
                    </ListItem>
                    {index < userLogs.length - 1 && <Divider />}
                  </React.Fragment>
                ))
              ) : (
                <MDTypography variant="body2" textAlign="center" py={5}>
                  No activity logs found for this user.
                </MDTypography>
              )}
            </List>
          )}
        </DialogContent>
        <DialogActions>
          <MDButton onClick={handleCloseLogsModal} color="secondary">
            Close
          </MDButton>
        </DialogActions>
      </Dialog>
      <Dialog open={roleModalOpen} onClose={handleCloseRoleModal}>
        <DialogTitle>Change Role for {selectedUser?.username}</DialogTitle>
        <DialogContent>
          <MDBox component="form" role="form" mt={2} sx={{ width: "300px" }}>
            <FormControl fullWidth>
              <InputLabel id="role-select-label">New Role</InputLabel>
              <Select
                labelId="role-select-label"
                label="New Role"
                name="newRole"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
                sx={{ height: "45px" }}
              >
                <MenuItem value="Admin">Admin</MenuItem>
                <MenuItem value="Operator">Operator</MenuItem>
                <MenuItem value="Viewer">Viewer</MenuItem>
              </Select>
            </FormControl>
          </MDBox>
        </DialogContent>
        <DialogActions>
          <MDButton onClick={handleCloseRoleModal} color="secondary">
            Cancel
          </MDButton>
          <MDButton onClick={handleRoleChangeSubmit} color="info">
            Save Changes
          </MDButton>
        </DialogActions>
      </Dialog>

      <MDSnackbar
        key={snackbar.key}
        color={snackbar.color}
        icon={snackbar.color === "success" ? "check" : "warning"}
        title="User Management"
        content={snackbar.message}
        open={snackbar.open}
        onClose={closeSnackbar}
        autoHideDuration={3000}
        close={closeSnackbar}
      />
    </DashboardLayout>
  );
}

export default UserManagement;
