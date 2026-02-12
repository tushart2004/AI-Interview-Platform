#!/usr/bin/env node
const express = require('express');
const path = require('path');

const app = express();

// Serve static files from build
app.use(express.static(path.join(__dirname, 'build')));

// Serve index.html for all routes (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'build', 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Frontend server running on port ${PORT}`);
});
