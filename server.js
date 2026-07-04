const express = require("express");
const app = express();
const PORT = 3000;

// Middleware
app.use(express.json());
app.use(express.static("public"));

// Hardcoded credentials for each role
const users = {
  customer: {
    username: "customer",
    password: "cust123",
  },
  admin: {
    username: "admin",
    password: "admin123",
  },
};

// Status Route
app.get("/status", (req, res) => {
  res.json({
    success: true,
    message: "Server is Active",
    technology: "Express JS",
    port: PORT,
  });
});

// Login Route (handles both Customer and Admin)
app.post("/login", (req, res) => {
  const { role, username, password } = req.body;

  // 1. Check that a valid role was sent
  if (!role || !users[role]) {
    return res.json({
      success: false,
      message: "Please select a valid role (Customer or Admin).",
    });
  }

  const account = users[role];

  // 2. Validate credentials against the matching role
  if (username === account.username && password === account.password) {
    const roleLabel = role.charAt(0).toUpperCase() + role.slice(1);
    res.json({
      success: true,
      message: `${roleLabel} Login Successful`,
      role: role,
      user: username,
    });
  } else {
    res.json({
      success: false,
      message: "Invalid Credentials",
    });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Server Running on http://localhost:${PORT}`);
});
