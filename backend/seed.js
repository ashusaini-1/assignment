require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Project = require('./models/Project');
const Task = require('./models/Task');
const bcrypt = require('bcryptjs');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/teamtasker';

async function seed() {
  await mongoose.connect(MONGO_URI);
  await User.deleteMany({});
  await Project.deleteMany({});
  await Task.deleteMany({});

  const password = await bcrypt.hash('password', 10);
  const users = await User.insertMany([
    { name: 'Alice', email: 'alice@example.com', password },
    { name: 'Bob', email: 'bob@example.com', password },
    { name: 'Charlie', email: 'charlie@example.com', password },
  ]);

  const projects = await Project.insertMany([
    { title: 'Project Alpha', description: 'First project', owner: users[0]._id },
    { title: 'Project Beta', description: 'Second project', owner: users[1]._id },
  ]);

  await Task.insertMany([
    { project: projects[0]._id, title: 'Setup repo', description: 'Initialize git', status: 'Done', priority: 'High', assignee: users[0]._id },
    { project: projects[0]._id, title: 'Design DB', description: 'Plan schema', status: 'In Progress', priority: 'Medium', assignee: users[1]._id },
    { project: projects[1]._id, title: 'Frontend UI', description: 'Build React app', status: 'Todo', priority: 'High', assignee: users[2]._id },
  ]);

  console.log('Seed complete!');
  process.exit();
}

seed();
