// backend/user-service.js

const fs = require("fs").promises;
const path = require("path");
const bcrypt = require("bcryptjs");

const usersFilePath = path.join(__dirname, "users.json");

const readUsers = async () => {
  try {
    const data = await fs.readFile(usersFilePath, "utf8");
    return JSON.parse(data);
  } catch (error) {
    if (error.code === "ENOENT") {
      console.log("users.json not found. Creating a new one with a default admin...");
      const defaultAdminPassword = "admin";
      const hashedPassword = await bcrypt.hash(defaultAdminPassword, 10);
      const defaultUsers = [
        {
          id: 1,
          username: "admin",
          password: hashedPassword,
          role: "Admin",
          createdAt: new Date().toISOString(),
          // --- NEW: Add context fields for the default admin ---
          lastLoginIp: null,
          lastLoginUserAgent: null,
        },
      ];
      await writeUsers(defaultUsers);
      return defaultUsers;
    }
    throw error;
  }
};

const writeUsers = async (users) => {
  await fs.writeFile(usersFilePath, JSON.stringify(users, null, 2), "utf8");
};

const userService = {
  async getUsers() {
    return await readUsers();
  },

  async findUserByUsername(username) {
    const users = await readUsers();
    return users.find((u) => u.username.toLowerCase() === username.toLowerCase());
  },

  async findUserById(id) {
    const users = await readUsers();
    return users.find((u) => u.id === id);
  },

  async addUser(userData) {
    const { username, password, role } = userData;
    const users = await readUsers();
    const existingUser = users.find((u) => u.username.toLowerCase() === username.toLowerCase());
    if (existingUser) {
      throw new Error("Username already exists.");
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const maxId = users.reduce((max, user) => (user.id > max ? user.id : max), 0);
    const newUser = {
      id: maxId + 1,
      username,
      password: hashedPassword,
      role,
      createdAt: new Date().toISOString(),
      // --- NEW: Add context fields for new users ---
      lastLoginIp: null,
      lastLoginUserAgent: null,
    };
    users.push(newUser);
    await writeUsers(users);
    return newUser;
  },

  // --- NEW: This function will update the user's context upon a successful login ---
  async updateUserLoginContext(userId, ip, userAgent) {
    const users = await readUsers();
    const userIndex = users.findIndex((u) => u.id === userId);
    if (userIndex !== -1) {
      users[userIndex].lastLoginIp = ip;
      users[userIndex].lastLoginUserAgent = userAgent;
      await writeUsers(users);
    }
  },

  async removeUser(id) {
    // ... (This function remains unchanged)
    let users = await readUsers();
    const userIndex = users.findIndex((u) => u.id === id);
    if (userIndex === -1) {
      throw new Error("User not found.");
    }
    const removedUser = users[userIndex];
    users.splice(userIndex, 1);
    await writeUsers(users);
    return removedUser;
  },

  async resetPassword(userId, newPassword) {
    // ... (This function remains unchanged)
    const users = await readUsers();
    const userIndex = users.findIndex((u) => u.id === userId);
    if (userIndex === -1) {
      throw new Error("User not found.");
    }
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    users[userIndex].password = hashedPassword;
    await writeUsers(users);
    return { message: "Password reset successfully." };
  },

  async changeUserRole(userId, newRole) {
    // ... (This function remains unchanged)
    const users = await readUsers();
    const userIndex = users.findIndex((u) => u.id === userId);
    if (userIndex === -1) {
      throw new Error("User not found.");
    }
    const oldRole = users[userIndex].role;
    users[userIndex].role = newRole;
    await writeUsers(users);
    return { updatedUser: users[userIndex], oldRole };
  },
};

module.exports = userService;