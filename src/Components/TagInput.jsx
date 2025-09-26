import { useState } from 'react';
import { Tag, X } from 'lucide-react';  

const TagInput = ({ tags, onChange, availableTags }) => {
    const [inputValue, setInputValue] = useState('');
    const [showSuggestions, setShowSuggestions] = useState(false);
  
    const filteredSuggestions = availableTags.filter(tag =>
      tag.name.toLowerCase().includes(inputValue.toLowerCase()) &&
      !tags.find(selectedTag => selectedTag.id === tag.id)
    );
  
    const addTag = (tag) => {
      if (!tags.find(t => t.id === tag.id)) {
        onChange([...tags, tag]);
      }
      setInputValue('');
      setShowSuggestions(false);
    };
  
    const removeTag = (tagId) => {
      onChange(tags.filter(tag => tag.id !== tagId));
    };
  
    const handleKeyPress = (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        if (filteredSuggestions.length > 0) {
          addTag(filteredSuggestions[0]);
        }
      }
    };
  
    return (
      <div className="relative">
        <div className="flex flex-wrap gap-2 mb-2">
          {tags.map(tag => (
            <span
              key={tag.id}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
            >
              <Tag className="h-3 w-3 mr-1" />
              {tag.name}
              <button
                type="button"
                onClick={() => removeTag(tag.id)}
                className="ml-2 hover:text-blue-600"
              >
                <X className="h-3 w-3" />
              </button>
            </span>
          ))}
        </div>
  
        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setShowSuggestions(e.target.value.length > 0);
          }}
          onKeyPress={handleKeyPress}
          placeholder="Type to search tags..."
          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
  
        {showSuggestions && filteredSuggestions.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-48 overflow-y-auto">
            {filteredSuggestions.map(tag => (
              <button
                key={tag.id}
                type="button"
                onClick={() => addTag(tag)}
                className="w-full px-3 py-2 text-left hover:bg-gray-100 flex items-center"
              >
                <Tag className="h-4 w-4 mr-2 text-gray-400" />
                {tag.name}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };
  