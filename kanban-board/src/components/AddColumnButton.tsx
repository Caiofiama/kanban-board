import { useState, useRef, useEffect } from 'react';
import { Plus, X } from 'lucide-react';

interface Props {
  onAdd: (title: string) => void;
}

export function AddColumnButton({ onAdd }: Props) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editing) inputRef.current?.focus();
  }, [editing]);

  const submit = () => {
    const trimmed = value.trim();
    if (trimmed) {
      onAdd(trimmed);
      setValue('');
      setEditing(false);
    }
  };

  const cancel = () => {
    setValue('');
    setEditing(false);
  };

  if (editing) {
    return (
      <div className="flex-shrink-0 w-72 bg-gray-100 rounded-xl p-3 h-fit">
        <input
          ref={inputRef}
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') submit();
            if (e.key === 'Escape') cancel();
          }}
          placeholder="Column name..."
          className="w-full px-3 py-2 text-sm bg-white border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent"
          aria-label="New column name"
        />
        <div className="flex gap-2 mt-2">
          <button
            onClick={submit}
            className="flex-1 py-1.5 text-sm font-medium text-white bg-violet-600 rounded-lg hover:bg-violet-700 transition-colors"
          >
            Add column
          </button>
          <button
            onClick={cancel}
            aria-label="Cancel adding column"
            className="p-1.5 text-gray-500 hover:bg-gray-200 rounded-lg transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      onClick={() => setEditing(true)}
      className="flex-shrink-0 w-72 flex items-center gap-2 px-4 py-3 text-sm font-medium text-gray-500 border-2 border-dashed border-gray-300 rounded-xl hover:border-violet-400 hover:text-violet-600 hover:bg-violet-50 transition-all"
      aria-label="Add new column"
    >
      <Plus className="w-4 h-4" />
      Add column
    </button>
  );
}
