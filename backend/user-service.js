// backend/user-service.js

const fs = require('fs').promises;
const path = require('path');
const bcrypt = require('bcryptjs');

const usersFilePath = path.join(__dirname, 'users.json');

// --- Helper Functions ---

// Function to read users from the JSON file
const readUsers = async () => {
    try {
        const data = await fs.readFile(usersFilePath, 'utf8');
        return JSON.parse(data);
    } catch (error) {
        // If the file doesn't exist, create it with a default admin user
        if (error.code === 'ENOENT') {
            console.log('users.json not found. Creating a new one with a default admin...');
            // IMPORTANT: The default password is "admin"
            const defaultAdminPassword = 'admin';
            const hashedPassword = await bcrypt.hash(defaultAdminPassword, 10);
            
            const defaultUsers = [
                {
                    id: 1,
                    username: 'admin',
                    password: hashedPassword,
                    role: 'Admin', // RBAC role
                    createdAt: new Date().toISOString()
                }
            ];
            await writeUsers(defaultUsers);
            return defaultUsers;
        }
        throw error;
    }
};

// Function to write users to the JSON file
const writeUsers = async (users) => {
    await fs.writeFile(usersFilePath, JSON.stringify(users, null, 2), 'utf8');
};

// --- Service Functions (Exported) ---

const userService = {
    // Get all users
    async getUsers() {
        return await readUsers();
    },

    // Find a single user by their username
    async findUserByUsername(username) {
        const users = await readUsers();
        return users.find(u => u.username.toLowerCase() === username.toLowerCase());
    },
    
    // Find a single user by their ID
    async findUserById(id) {
        const users = await readUsers();
        return users.find(u => u.id === id);
    },

    // Add a new user
    async addUser(userData) {
        const { username, password, role } = userData;
        const users = await readUsers();

        // Check if username already exists
        const existingUser = users.find(u => u.username.toLowerCase() === username.toLowerCase());
        if (existingUser) {
            throw new Error('Username already exists.');
        }

        // Hash the password before saving
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Find the highest current ID to generate a new one
        const maxId = users.reduce((max, user) => (user.id > max ? user.id : max), 0);

        const newUser = {
            id: maxId + 1,
            username,
            password: hashedPassword,
            role, // Should be 'Admin', 'Operator', or 'Viewer'
            createdAt: new Date().toISOString()
        };

        users.push(newUser);
        await writeUsers(users);
        return newUser;
    },

    // Remove a user by their ID
    async removeUser(id) {
        let users = await readUsers();
        const userIndex = users.findIndex(u => u.id === id);

        if (userIndex === -1) {
            throw new Error('User not found.');
        }

        const removedUser = users[userIndex];
        users.splice(userIndex, 1);
        
        await writeUsers(users);
        return removedUser; // Return the user that was removed
    }
};

module.exports = userService;