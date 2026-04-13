'use client';

import { useState, useEffect } from 'react';

type Item = {
  id: number;
  name: string;
  description: string;
};

export default function Home() {
  const [items, setItems] = useState<Item[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [newItemDesc, setNewItemDesc] = useState('');
  const [isOnline, setIsOnline] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(true);

  const API_URL = 'http://localhost:3001/api';

  const checkHealth = async () => {
    try {
      const res = await fetch(`${API_URL}/health`);
      if (res.ok) setIsOnline(true);
      else setIsOnline(false);
    } catch {
      setIsOnline(false);
    }
  };

  const fetchItems = async () => {
    try {
      const res = await fetch(`${API_URL}/items`);
      const data = await res.json();
      setItems(data);
    } catch (error) {
      console.error('Failed to fetch items:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkHealth();
    fetchItems();
    
    // Poll health check every 10 seconds
    const interval = setInterval(checkHealth, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleAddItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemName.trim()) return;

    try {
      const res = await fetch(`${API_URL}/items`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newItemName, description: newItemDesc }),
      });
      if (res.ok) {
        const addedItem = await res.json();
        setItems(prev => [...prev, addedItem]);
        setNewItemName('');
        setNewItemDesc('');
      }
    } catch (error) {
      console.error('Failed to add item:', error);
    }
  };

  const handleDeleteItem = async (id: number) => {
    try {
      const res = await fetch(`${API_URL}/items/${id}`, { method: 'DELETE' });
      if (res.ok) {
        setItems(prev => prev.filter(item => item.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete item:', error);
    }
  };

  return (
    <main className="container">
      <header className="header">
        <h1 className="title">System Dashboard</h1>
        <p className="subtitle">Manage everything in one modern, unified interface.</p>
        <div style={{ marginTop: '1rem' }}>
          <div className="status-badge">
             <div className={`status-dot ${isOnline ? 'online' : isOnline === false ? 'offline' : ''}`}></div>
             <span>{isOnline === null ? 'Checking...' : isOnline ? 'Backend Online' : 'Backend Offline'}</span>
          </div>
        </div>
      </header>

      <section className="glass-panel">
        <h2 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Add New Record</h2>
        <form onSubmit={handleAddItem} className="form-group">
          <input
            className="input-field"
            type="text"
            placeholder="Record Name"
            value={newItemName}
            onChange={e => setNewItemName(e.target.value)}
            required
            id="record-name-input"
          />
          <input
            className="input-field"
            type="text"
            placeholder="Description (Optional)"
            value={newItemDesc}
            onChange={e => setNewItemDesc(e.target.value)}
            id="record-desc-input"
          />
          <button type="submit" className="btn btn-primary" id="add-record-btn">
            Create Record
          </button>
        </form>
      </section>

      <section className="glass-panel">
        <h2 style={{ marginBottom: '1.5rem', color: 'var(--text-primary)' }}>Current Records</h2>
        {loading ? (
          <p style={{ color: 'var(--text-secondary)' }}>Loading data...</p>
        ) : items.length === 0 ? (
          <p style={{ color: 'var(--text-secondary)' }}>No records found. Create one above.</p>
        ) : (
          <div className="item-list">
            {items.map(item => (
              <article key={item.id} className="item-card">
                <div className="item-content">
                  <h3>{item.name}</h3>
                  <p>{item.description || 'No description provided.'}</p>
                </div>
                <div className="item-actions">
                  <button 
                    onClick={() => handleDeleteItem(item.id)}
                    className="btn btn-danger"
                    aria-label={`Delete ${item.name}`}
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
