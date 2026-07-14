import { useState, useRef, useEffect, useCallback } from 'react';
import AudioRecorder from './AudioRecorder';

const COLORS = [
  { name: 'White', value: '#ffffff' },
  { name: 'Cream', value: '#FFF8F0' },
  { name: 'Lavender', value: '#F0E6FF' },
  { name: 'Sky', value: '#E6F3FF' },
  { name: 'Mint', value: '#E6FFF0' },
  { name: 'Peach', value: '#FFE6E0' },
  { name: 'Lemon', value: '#FFFBE6' },
  { name: 'Rose', value: '#FFE6EE' },
];

export default function NoteEditor({ note, onUpdate, onDelete, onTogglePin }) {
  const [title, setTitle] = useState(note?.title || '');
  const [content, setContent] = useState(note?.content || '');
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const textareaRef = useRef(null);
  const colorPickerRef = useRef(null);

  useEffect(() => {
    if (note) {
      setTitle(note.title);
      setContent(note.content);
    }
  }, [note?.id]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
    }
  }, [content]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (colorPickerRef.current && !colorPickerRef.current.contains(e.target)) {
        setShowColorPicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleTitleChange = useCallback((e) => {
    setTitle(e.target.value);
    if (note) onUpdate(note.id, { title: e.target.value });
  }, [note, onUpdate]);

  const handleContentChange = useCallback((e) => {
    setContent(e.target.value);
    if (note) onUpdate(note.id, { content: e.target.value });
  }, [note, onUpdate]);

  const handleVoiceTranscript = useCallback((text) => {
    const newContent = content ? `${content} ${text}` : text;
    setContent(newContent);
    if (note) onUpdate(note.id, { content: newContent });
  }, [content, note, onUpdate]);

  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newContent = content.substring(0, start) + '  ' + content.substring(end);
      setContent(newContent);
      if (note) onUpdate(note.id, { content: newContent });
    }
  };

  if (!note) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-gray-300 animate-fadeIn">
        <svg className="w-20 h-20 mb-6 opacity-30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={0.5}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
        </svg>
        <p className="text-sm uppercase tracking-[0.3em] font-light">Select or create a note</p>
        <p className="text-xs text-gray-200 mt-2 tracking-wider">to begin writing</p>
      </div>
    );
  }

  return (
    <div
      className="flex-1 flex flex-col overflow-hidden transition-colors duration-300"
      style={{ backgroundColor: note.color || '#ffffff' }}
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-gray-100/50">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onTogglePin(note.id)}
            className={`p-2 rounded-lg transition-all ${
              note.pinned
                ? 'bg-amber-50 text-amber-600'
                : 'text-gray-300 hover:text-gray-500 hover:bg-gray-50'
            }`}
            title={note.pinned ? 'Unpin note' : 'Pin note'}
          >
            <svg className="w-4 h-4" fill={note.pinned ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
          </button>

          <div className="relative" ref={colorPickerRef}>
            <button
              onClick={() => setShowColorPicker(!showColorPicker)}
              className="flex items-center gap-1.5 p-2 rounded-lg text-gray-300 hover:text-gray-500 hover:bg-gray-50 transition-all"
              title="Note color"
            >
              <div
                className="w-4 h-4 rounded-full border border-gray-200"
                style={{ backgroundColor: note.color || '#ffffff' }}
              />
            </button>

            {showColorPicker && (
              <div className="absolute top-full left-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 p-3 z-50 animate-fadeIn">
                <div className="grid grid-cols-4 gap-2">
                  {COLORS.map((c) => (
                    <button
                      key={c.value}
                      onClick={() => {
                        onUpdate(note.id, { color: c.value });
                        setShowColorPicker(false);
                      }}
                      className={`w-8 h-8 rounded-full border-2 transition-transform hover:scale-110 ${
                        note.color === c.value ? 'border-gray-800 scale-110' : 'border-gray-100'
                      }`}
                      style={{ backgroundColor: c.value }}
                      title={c.name}
                    />
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-300 tracking-wider uppercase">
            {new Date(note.updatedAt).toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>

          <div className="relative">
            <button
              onClick={() => setShowActions(!showActions)}
              className="p-2 rounded-lg text-gray-300 hover:text-gray-500 hover:bg-gray-50 transition-all"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
              </svg>
            </button>

            {showActions && (
              <div className="absolute top-full right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 py-2 w-48 z-50 animate-fadeIn">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${note.title}\n\n${note.content}`);
                    setShowActions(false);
                  }}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-xs text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                  Copy to Clipboard
                </button>
                <button
                  onClick={() => {
                    const blob = new Blob([`${note.title}\n\n${note.content}`], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `${note.title.replace(/[^a-z0-9]/gi, '_')}.txt`;
                    a.click();
                    URL.revokeObjectURL(url);
                    setShowActions(false);
                  }}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-xs text-gray-600 hover:bg-gray-50 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Download as .txt
                </button>
                <div className="border-t border-gray-100 my-1"></div>
                <button
                  onClick={() => {
                    onDelete(note.id);
                    setShowActions(false);
                  }}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-xs text-red-500 hover:bg-red-50 transition-colors"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  Delete Note
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 overflow-y-auto px-8 py-6">
        <input
          type="text"
          value={title}
          onChange={handleTitleChange}
          placeholder="Untitled"
          className="w-full text-3xl font-light tracking-wide text-gray-800 bg-transparent outline-none placeholder-gray-200 mb-6"
        />

        <div className="mb-6">
          <AudioRecorder onTranscript={handleVoiceTranscript} />
        </div>

        <textarea
          ref={textareaRef}
          value={content}
          onChange={handleContentChange}
          onKeyDown={handleKeyDown}
          placeholder="Start writing, or use voice input above..."
          className="w-full min-h-[400px] bg-transparent outline-none text-gray-600 leading-relaxed text-[15px] resize-none placeholder-gray-200"
          style={{ fontFeatureSettings: '"liga" 1' }}
        />
      </div>

      {/* Word count */}
      <div className="px-6 py-3 border-t border-gray-100/50 flex justify-between text-[10px] text-gray-300 uppercase tracking-widest">
        <span>{content.split(/\s+/).filter(Boolean).length} words</span>
        <span>{content.length} characters</span>
      </div>
    </div>
  );
}
