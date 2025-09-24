import React, { useState, useEffect, useMemo, useCallback } from "react";
import apiClient from "apiClient"; // IMPORTED

// @mui material components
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

// Material Dashboard 2 React components
import MDBox from "components/MDBox";
import MDTypography from "components/MDTypography";
import MDButton from "components/MDButton";
import MDSnackbar from "components/MDSnackbar";

// Material Dashboard 2 React example components
import DashboardLayout from "examples/LayoutContainers/DashboardLayout";
import DashboardNavbar from "examples/Navbars/DashboardNavbar";
import Footer from "examples/Footer";
import DataTable from "examples/Tables/DataTable";

// Data
import usersTableData from "layouts/usermanagement/data/usersTableData";

function UserManagement() {
  const [users, setUsers] = useState([]);
  const [addUserModalOpen, setAddUserModalOpen] = useState(false);
  const [newUser, setNewUser] = useState({ username: "", password: "", role: "Viewer" });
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

  const closeSnackbar = () => setSnackbar({ ...snackbar, open: false });
  const handleOpenAddUserModal = () => setAddUserModalOpen(true);
  const handleCloseAddUserModal = () => setAddUserModalOpen(false);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewUser((prev) => ({ ...prev, [name]: value }));
  };

  const fetchUsers = useCallback(async () => {
    try {
      // REPLACED FETCH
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
      // REPLACED FETCH
      const addedUser = await apiClient("/api/users", {
        method: "POST",
        body: JSON.stringify(newUser),
      });
      setUsers((prevUsers) => [...prevUsers, addedUser]);
      setSnackbar({
        open: true,
        color: "success",
        message: `User "${addedUser.username}" added successfully.`,
      });
      handleCloseAddUserModal();
    } catch (error) {
      console.error("Error adding user:", error);
      setSnackbar({ open: true, color: "error", message: "Failed to add user." });
    }
  };

  const handleDeleteUser = async (userId, username) => {
    if (!window.confirm(`Are you sure you want to delete the user "${username}"?`)) {
      return;
    }
    try {
      // REPLACED FETCH
      await apiClient(`/api/users/${userId}`, {
        method: "DELETE",
      });
      setUsers((prevUsers) => prevUsers.filter((user) => user.id !== userId));
      setSnackbar({
        open: true,
        color: "success",
        message: `User "${username}" deleted successfully.`,
      });
    } catch (error) {
      console.error("Error deleting user:", error);
      setSnackbar({ open: true, color: "error", message: "Failed to delete user." });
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
      // REPLACED FETCH
      await apiClient(`/api/users/${selectedUser.id}/reset-password`, {
        method: "PUT",
        body: JSON.stringify({ newPassword }),
      });
      setSnackbar({
        open: true,
        color: "success",
        message: `Password for ${selectedUser.username} has been reset successfully.`,
      });
      handleCloseResetModal();
    } catch (error) {
      console.error("Error resetting password:", error);
      setSnackbar({ open: true, color: "error", message: "Failed to reset password." });
    }
  };

  const handleOpenLogsModal = async (user) => {
    setSelectedUser(user);
    setLogsModalOpen(true);
    setIsLoadingLogs(true);
    try {
      // REPLACED FETCH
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
      // REPLACED FETCH
      const updatedUser = await apiClient(`/api/users/${selectedUser.id}/role`, {
        method: "PUT",
        body: JSON.stringify({ newRole }),
      });
      setUsers((prevUsers) =>
        prevUsers.map((user) => (user.id === updatedUser.id ? updatedUser : user))
      );
      setSnackbar({
        open: true,
        color: "success",
        message: `Role for ${updatedUser.username} changed to ${updatedUser.role}.`,
      });
      handleCloseRoleModal();
    } catch (error) {
      console.error("Error changing role:", error);
      setSnackbar({ open: true, color: "error", message: error.message });
    }
  };

  const { columns, rows } = useMemo(
    () =>
      usersTableData(
        users,
        handleDeleteUser,
        handleOpenResetModal,
        handleOpenLogsModal,
        handleOpenRoleModal
      ),
    [users]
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
                  &nbsp;Add New User
                </MDButton>
              </MDBox>
              <MDBox pt={3}>
                <DataTable
                  table={{ columns, rows }}
                  isSorted={false}
                  entriesPerPage={false}
                  showTotalEntries={false}
                  noEndBorder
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
                name="password"
                label="Password"
                type="password"
                variant="outlined"
                fullWidth
                onChange={handleInputChange}
              />
            </MDBox>
            <MDBox mb={2}>
              <FormControl fullWidth>
                <InputLabel id="role-select-label">Role</InputLabel>
                <Select
                  labelId="role-select-label"
                  name="role"
                  value={newUser.role}
                  onChange={handleInputChange}
                  sx={{ height: "45px" }}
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
        color={snackbar.color}
        icon={snackbar.color === "success" ? "check" : "warning"}
        title="User Management"
        content={snackbar.message}
        open={snackbar.open}
        onClose={closeSnackbar}
        close={closeSnackbar}
        bgWhite
      />
    </DashboardLayout>
  );
}

export default UserManagement;
