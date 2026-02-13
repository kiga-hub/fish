const express = require('express');
const cors = require('cors');
const app = express();
const port = 3001;

app.use(cors());
app.use(express.json());

// Mock data for fish categories
const fishCategories = [
  { id: 1, name: '金鱼', description: '金鱼是一种常见的观赏鱼。' },
  { id: 2, name: '热带鱼', description: '热带鱼种类繁多，色彩艳丽。' },
  // Add more categories
];

// Mock care guides
const careGuides = {
  '金鱼': {
    tankSize: '80缸',
    filter: '底滤或侧滤',
    waterParams: { pH: '7.0-8.0', ammonia: '<0.1', nitrite: '<0.1', nitrate: '<20' },
    feeding: '每天喂食1-2次，适量',
    breeding: '在春季繁殖，注意水温',
    oxygenation: '使用气泵保持氧气充足'
  },
  // Add more
};

app.get('/api/categories', (req, res) => {
  res.json(fishCategories);
});

app.get('/api/care/:fish', (req, res) => {
  const fish = req.params.fish;
  res.json(careGuides[fish] || {});
});

app.post('/api/identify', (req, res) => {
  // Mock image recognition
  res.json({ identified: '金鱼' });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
