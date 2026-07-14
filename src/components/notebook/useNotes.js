import { useState, useEffect, useCallback } from 'react';

const STORAGE_KEY = 'aura-notebook-notes';

const generateId = () => `note_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

const createNewNote = (title = 'Untitled Note', content = '') => ({
  id: generateId(),
  title,
  content,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  pinned: false,
  color: '#ffffff',
});

export default function useNotes() {
  const [notes, setNotes] = useState(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [activeNoteId, setActiveNoteId] = useState(() => {
    const stored = localStorage.getItem(`${STORAGE_KEY}-active`);
    return stored || null;
  });

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(notes));
  }, [notes]);

  useEffect(() => {
    if (activeNoteId) {
      localStorage.setItem(`${STORAGE_KEY}-active`, activeNoteId);
    }
  }, [activeNoteId]);

  const addNote = useCallback(() => {
    const note = createNewNote();
    setNotes(prev => [note, ...prev]);
    setActiveNoteId(note.id);
    return note.id;
  }, []);

  const updateNote = useCallback((id, updates) => {
    setNotes(prev =>
      prev.map(n =>
        n.id === id ? { ...n, ...updates, updatedAt: new Date().toISOString() } : n
      )
    );
  }, []);

  const deleteNote = useCallback((id) => {
    setNotes(prev => prev.filter(n => n.id !== id));
    setActiveNoteId(prev => (prev === id ? null : prev));
  }, []);

  const togglePin = useCallback((id) => {
    setNotes(prev =>
      prev.map(n => (n.id === id ? { ...n, pinned: !n.pinned } : n))
    );
  }, []);

  const setNoteColor = useCallback((id, color) => {
    setNotes(prev =>
      prev.map(n => (n.id === id ? { ...n, color } : n))
    );
  }, []);

  const filteredNotes = notes
    .filter(n => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        n.title.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => {
      if (a.pinned && !b.pinned) return -1;
      if (!a.pinned && b.pinned) return 1;
      return new Date(b.updatedAt) - new Date(a.updatedAt);
    });

  const activeNote = notes.find(n => n.id === activeNoteId) || null;

  return {
    notes: filteredNotes,
    activeNote,
    activeNoteId,
    setActiveNoteId,
    addNote,
    updateNote,
    deleteNote,
    togglePin,
    setNoteColor,
    searchQuery,
    setSearchQuery,
  };
}
