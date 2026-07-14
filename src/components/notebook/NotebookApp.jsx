import { useState, useCallback } from 'react';
import useNotes from './useNotes';
import NoteCard from './NoteCard';
import NoteEditor from './NoteEditor';

export default function NotebookApp({ onBack }) {
  const {
    notes,
    activeNote,
    activeNoteId,
    setActiveNoteId,
    addNote,
    updateNote,
    deleteNote,
    togglePin,
    searchQuery,
    setSearchQuery,
  } = useNotes();

  const [sidebarOpen, setSidebarOpen] = useState(true);

  const handleAddNote = useCallback(() => {
    addNote();
  }, [addNote]);

  return (
    <div className="fixed inset-0 bg-white flex flex-col z-50 animate-fadeIn">
      {/* Header */}
      <header className="flex items-center justify-between h-14 px-4 border-b border-gray-100 bg-white shrink-0 z-20">
        <div className="flex items-center gap-3">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-3 py-1.5 text-xs text-gray-500 hover:text-gray-800 hover:bg-gray-50 rounded-lg transition-colors uppercase tracking-wider"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Back
          </button>

          <div className="h-5 w-px bg-gray-200"></div>

          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-[#2C2A29]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
            </svg>
            <h1 className="text-sm font-medium tracking-wide uppercase">Notebook</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-300 tracking-widest uppercase hidden sm:block">
            {notes.length} note{notes.length !== 1 ? 's' : ''}
          </span>

          <button
            onClick={handleAddNote}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#2C2A29] text-white text-xs uppercase tracking-wider rounded-lg hover:bg-[#444241] transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
            </svg>
            <span className="hidden sm:inline">New Note</span>
          </button>

          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-50 rounded-lg transition-colors lg:hidden"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              {sidebarOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
              )}
            </svg>
          </button>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`${
            sidebarOpen ? 'translate-x-0' : '-translate-x-full'
          } lg:translate-x-0 fixed lg:relative z-10 w-full sm:w-80 h-full bg-white border-r border-gray-100 flex flex-col transition-transform duration-300 ease-in-out`}
        >
          {/* Search */}
          <div className="p-3 border-b border-gray-50">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search notes..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-100 rounded-lg text-sm outline-none focus:border-gray-300 transition-colors placeholder-gray-300"
              />
            </div>
          </div>

          {/* Notes List */}
          <div className="flex-1 overflow-y-auto">
            {notes.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-gray-300 px-6">
                <svg className="w-12 h-12 mb-3 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={0.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                <p className="text-xs text-center uppercase tracking-[0.2em] font-light">
                  {searchQuery ? 'No matching notes' : 'No notes yet'}
                </p>
                <p className="text-[10px] text-gray-200 mt-1.5 tracking-wider">
                  {searchQuery ? 'Try a different search' : 'Click "New Note" to start'}
                </p>
              </div>
            ) : (
              notes.map((note) => (
                <NoteCard
                  key={note.id}
                  note={note}
                  isActive={note.id === activeNoteId}
                  onClick={() => {
                    setActiveNoteId(note.id);
                    if (window.innerWidth < 1024) setSidebarOpen(false);
                  }}
                  onTogglePin={togglePin}
                  onDelete={deleteNote}
                />
              ))
            )}
          </div>

          {/* Sidebar Footer */}
          <div className="p-3 border-t border-gray-50">
            <button
              onClick={handleAddNote}
              className="w-full flex items-center justify-center gap-2 py-2.5 border border-dashed border-gray-200 rounded-lg text-xs text-gray-400 hover:text-gray-600 hover:border-gray-300 transition-colors uppercase tracking-wider"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              New Note
            </button>
          </div>
        </aside>

        {/* Backdrop for mobile sidebar */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 bg-black/20 z-[5] lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Main Editor */}
        <NoteEditor
          note={activeNote}
          onUpdate={updateNote}
          onDelete={deleteNote}
          onTogglePin={togglePin}
        />
      </div>
    </div>
  );
}
