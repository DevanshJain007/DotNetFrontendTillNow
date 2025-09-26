import React, { useState, useEffect } from 'react';
import { Save, Eye, X, Plus, Trash2, Tag, Folder, Image, Bold, Italic, List, Link, Code } from 'lucide-react';

// Rich Text Editor Component (Simple version)
const RichTextEditor = ({ value, onChange, placeholder }) => {
  const [showPreview, setShowPreview] = useState(false);
  
  const handleKeyDown = (e) => {
    // Handle tab for indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      const start = e.target.selectionStart;
      const end = e.target.selectionEnd;
      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      onChange(newValue);
      // Set cursor position
      setTimeout(() => {
        e.target.selectionStart = e.target.selectionEnd = start + 2;
      }, 0);
    }
  };

  const insertMarkdown = (prefix, suffix = '') => {
    const textarea = document.getElementById('content-editor');
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    const newText = value.substring(0, start) + prefix + selectedText + suffix + value.substring(end);
    onChange(newText);
    
    // Set cursor position
    setTimeout(() => {
      textarea.focus();
      const newCursorPos = start + prefix.length + selectedText.length + suffix.length;
      textarea.setSelectionRange(newCursorPos, newCursorPos);
    }, 0);
  };

  const renderPreview = (markdown) => {
    // Simple markdown to HTML conversion
    return markdown
      .replace(/^# (.*$)/gm, '<h1>$1</h1>')
      .replace(/^## (.*$)/gm, '<h2>$1</h2>')
      .replace(/^### (.*$)/gm, '<h3>$1</h3>')
      .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/`(.*?)`/g, '<code>$1</code>')
      .replace(/\n/g, '<br>');
  };

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="bg-gray-50 border-b border-gray-300 p-2 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={() => insertMarkdown('**', '**')}
            className="p-2 hover:bg-gray-200 rounded"
            title="Bold"
          >
            <Bold className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertMarkdown('*', '*')}
            className="p-2 hover:bg-gray-200 rounded"
            title="Italic"
          >
            <Italic className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertMarkdown('`', '`')}
            className="p-2 hover:bg-gray-200 rounded"
            title="Code"
          >
            <Code className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => insertMarkdown('## ', '')}
            className="p-2 hover:bg-gray-200 rounded text-sm font-medium"
            title="Heading"
          >
            H2
          </button>
          <button
            type="button"
            onClick={() => insertMarkdown('- ', '')}
            className="p-2 hover:bg-gray-200 rounded"
            title="List"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
        
        <button
          type="button"
          onClick={() => setShowPreview(!showPreview)}
          className={`px-3 py-1 rounded text-sm ${showPreview ? 'bg-blue-100 text-blue-700' : 'hover:bg-gray-200'}`}
        >
          <Eye className="h-4 w-4 inline mr-1" />
          {showPreview ? 'Edit' : 'Preview'}
        </button>
      </div>

      {/* Content Area */}
      {showPreview ? (
        <div 
          className="p-4 min-h-96 prose max-w-none"
          dangerouslySetInnerHTML={{ __html: renderPreview(value) }}
        />
      ) : (
        <textarea
          id="content-editor"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          className="w-full p-4 min-h-96 resize-none border-none focus:outline-none font-mono text-sm"
          style={{ fontFamily: 'Monaco, Consolas, "Lucida Console", monospace' }}
        />
      )}
    </div>
  );
};