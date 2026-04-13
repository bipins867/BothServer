const express = require('express');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// In-memory data store
let items = [
    { id: 1, name: 'Sample Item 1', description: 'This is a sample item' },
    { id: 2, name: 'Sample Item 2', description: 'Another sample item' }
];

// Health Check Endpoint
app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// CRUD Operations

// CREATE
app.post('/api/items', (req, res) => {
    const { name, description } = req.body;
    if (!name) {
        return res.status(400).json({ error: 'Name is required' });
    }
    const newItem = {
        id: items.length > 0 ? Math.max(...items.map(i => i.id)) + 1 : 1,
        name,
        description: description || ''
    };
    items.push(newItem);
    res.status(201).json(newItem);
});

// READ (All)
app.get('/api/items', (req, res) => {
    res.status(200).json(items);
});

// READ (Single)
app.get('/api/items/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const item = items.find(i => i.id === id);
    if (!item) {
        return res.status(404).json({ error: 'Item not found' });
    }
    res.status(200).json(item);
});

// UPDATE
app.put('/api/items/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const { name, description } = req.body;
    
    const index = items.findIndex(i => i.id === id);
    if (index === -1) {
        return res.status(404).json({ error: 'Item not found' });
    }

    items[index] = {
        ...items[index],
        name: name !== undefined ? name : items[index].name,
        description: description !== undefined ? description : items[index].description
    };
    
    res.status(200).json(items[index]);
});

// DELETE
app.delete('/api/items/:id', (req, res) => {
    const id = parseInt(req.params.id, 10);
    const index = items.findIndex(i => i.id === id);
    if (index === -1) {
        return res.status(404).json({ error: 'Item not found' });
    }
    
    const deletedItem = items.splice(index, 1);
    res.status(200).json(deletedItem[0]);
});

app.listen(PORT, () => {
    console.log(`Backend server is running on http://localhost:${PORT}`);
});
