import { memo } from 'react';

function NoteCard({ note, isActive, onClick, onTogglePin, onDelete }) {
  const preview = note.content
    ? note.content.substring(0, 120).replace(/\n/g, ' ')
    : 'No content yet...';

  const timeAgo = (date) => {
    const now = new Date();
    const then = new Date(date);
    const diff = Math.floor((now - then) / 1000);

    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    if (diff < 604800) return `${Math.floor(diff / 86400)}d ago`;
    return then.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div
      onClick={onClick}
      className={`group relative px-4 py-3.5 cursor-pointer transition-all duration-200 border-b border-gray-50 ${
        isActive
          ? 'bg-[#2C2A29] text-white'
          : 'hover:bg-gray-50'
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-1.5">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          {note.pinned && (
            <svg
              className={`w-3 h-3 shrink-0 ${isActive ? 'text-amber-400' : 'text-amber-400'}`}
              fill="currentColor"
              viewBox="0 0 24 24"
            >
              <path d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
          )}
          <h3 className={`text-sm font-medium truncate ${isActive ? '' : 'text-gray-800'}`}>
            {note.title || 'Untitled'}
          </h3>
        </div>

        <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onTogglePin(note.id);
            }}
            className={`p-1 rounded transition-colors ${
              isActive ? 'hover:bg-white/10 text-white/60 hover:text-white' : 'hover:bg-gray-100 text-gray-400 hover:text-gray-600'
            }`}
            title={note.pinned ? 'Unpin' : 'Pin'}
          >
            <svg className="w-3 h-3" fill={note.pinned ? 'currentColor' : 'none'} viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z" />
            </svg>
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              if (confirm('Delete this note?')) onDelete(note.id);
            }}
            className={`p-1 rounded transition-colors ${
              isActive ? 'hover:bg-white/10 text-white/60 hover:text-white' : 'hover:bg-gray-100 text-gray-400 hover:text-red-500'
            }`}
            title="Delete"
          >
            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      </div>

      <p className={`text-xs leading-relaxed line-clamp-2 mb-2 ${isActive ? 'text-white/50' : 'text-gray-400'}`}>
        {preview}
      </p>

      <div className="flex items-center justify-between">
        <div
          className="w-2.5 h-2.5 rounded-full border border-gray-100/20"
          style={{ backgroundColor: note.color || '#ffffff' }}
        />
        <span className={`text-[10px] ${isActive ? 'text-white/30' : 'text-gray-300'}`}>
          {timeAgo(note.updatedAt)}
        </span>
      </div>
    </div>
  );
}

export default memo(NoteCard);
