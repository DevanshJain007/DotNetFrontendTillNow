import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Save, X, Image, Tag, RichTextEditor } from 'lucide-react';
import TagInput from './TagInput';


const BlogPostEditor = ({ postId, onSave, onCancel, apiCall }) => {
    const [formData, setFormData] = useState({
      title: '',
      excerpt: '',
      content: '',
      categoryId: '',
      isPublished: false
    });
    
    const [selectedTags, setSelectedTags] = useState([]);
    const [categories, setCategories] = useState([]);
    const [availableTags, setAvailableTags] = useState([]);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [showImageUpload, setShowImageUpload] = useState(false);
  
    // Fetch initial data
    useEffect(() => {
      fetchCategories();
      fetchTags();
      if (postId) {
        fetchPost();
      }
    }, [postId]);
  
    const fetchPost = async () => {
      try {
        setLoading(true);
        const post = await apiCall(`/blogposts/${postId}`);
        setFormData({
          title: post.title,
          excerpt: post.excerpt || '',
          content: post.content,
          categoryId: post.categoryId || '',
          isPublished: post.isPublished
        });
        setSelectedTags(post.tags || []);
      } catch (err) {
        setError(`Failed to load post: ${err.message}`);
      } finally {
        setLoading(false);
      }
    };
  
    const fetchCategories = async () => {
      try {
        const data = await apiCall('/categories');
        setCategories(data);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
  
    const fetchTags = async () => {
      try {
        const data = await apiCall('/tags');
        setAvailableTags(data);
      } catch (err) {
        console.error('Failed to fetch tags:', err);
      }
    };
  
    const handleSave = async (publish = false) => {
      if (!formData.title.trim()) {
        setError('Title is required');
        return;
      }
  
      if (!formData.content.trim()) {
        setError('Content is required');
        return;
      }
  
      try {
        setSaving(true);
        setError('');
  
        const postData = {
          title: formData.title,
          excerpt: formData.excerpt,
          content: formData.content,
          categoryId: formData.categoryId ? parseInt(formData.categoryId) : null,
          tagIds: selectedTags.map(tag => tag.id),
          isPublished: publish
        };
  
        let result;
        if (postId) {
          result = await apiCall(`/blogposts/${postId}`, {
            method: 'PUT',
            body: JSON.stringify(postData)
          });
        } else {
          result = await apiCall('/blogposts', {
            method: 'POST',
            body: JSON.stringify(postData)
          });
        }
  
        if (onSave) {
          onSave(result);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setSaving(false);
      }
    };
  
    const insertImagePlaceholder = () => {
      const imageMarkdown = '\n![Image description](https://via.placeholder.com/600x300)\n';
      setFormData({
        ...formData,
        content: formData.content + imageMarkdown
      });
      setShowImageUpload(false);
    };
  
    if (loading) {
      return (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Loading post...</span>
        </div>
      );
    }
  
    return (
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm border">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center">
            <h1 className="text-2xl font-bold">
              {postId ? 'Edit Post' : 'Create New Post'}
            </h1>
            <button
              onClick={onCancel}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
  
          <div className="p-6">
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-6">
                <p className="text-red-800 text-sm">{error}</p>
              </div>
            )}
  
            {/* Title */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Title *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Enter your blog post title..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg"
              />
            </div>
  
            {/* Excerpt */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Excerpt
              </label>
              <textarea
                value={formData.excerpt}
                onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                placeholder="Brief description of your post (optional)..."
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
  
            {/* Category and Tags Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Category
                </label>
                <select
                  value={formData.categoryId}
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select a category</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
  
              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tags
                </label>
                <TagInput
                  tags={selectedTags}
                  onChange={setSelectedTags}
                  availableTags={availableTags}
                />
              </div>
            </div>
  
            {/* Content Editor */}
            <div className="mb-6">
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-medium text-gray-700">
                  Content *
                </label>
                <button
                  type="button"
                  onClick={() => setShowImageUpload(!showImageUpload)}
                  className="text-sm text-blue-600 hover:text-blue-700 flex items-center"
                >
                  <Image className="h-4 w-4 mr-1" />
                  Add Image
                </button>
              </div>
              
              {showImageUpload && (
                <div className="mb-4 p-4 bg-gray-50 rounded-md">
                  <p className="text-sm text-gray-600 mb-2">
                    Click to insert a placeholder image (replace URL in markdown):
                  </p>
                  <button
                    type="button"
                    onClick={insertImagePlaceholder}
                    className="px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
                  >
                    Insert Image Placeholder
                  </button>
                </div>
              )}
  
              <RichTextEditor
                value={formData.content}
                onChange={(content) => setFormData({ ...formData, content })}
                placeholder="Write your blog post content here... 
  
  You can use Markdown:
  # Heading 1
  ## Heading 2
  **bold text**
  *italic text*
  `code`
  - List items
  
  Happy writing! 🚀"
              />
            </div>
  
            {/* Publishing Options */}
            <div className="mb-6">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="isPublished"
                  checked={formData.isPublished}
                  onChange={(e) => setFormData({ ...formData, isPublished: e.target.checked })}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="isPublished" className="ml-2 block text-sm text-gray-700">
                  Publish immediately
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {formData.isPublished 
                  ? 'This post will be visible to all visitors'
                  : 'This post will be saved as a draft'
                }
              </p>
            </div>
  
            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-6 border-t border-gray-200">
              <button
                onClick={() => handleSave(true)}
                disabled={saving}
                className="flex items-center justify-center px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-md font-medium transition-colors"
              >
                <Save className="h-4 w-4 mr-2" />
                {saving ? 'Publishing...' : 'Publish'}
              </button>
  
              <button
                onClick={() => handleSave(false)}
                disabled={saving}
                className="flex items-center justify-center px-6 py-3 bg-gray-600 hover:bg-gray-700 disabled:bg-gray-400 text-white rounded-md font-medium transition-colors"
              >
                <Save className="h-4 w-4 mr-2" />
                {saving ? 'Saving...' : 'Save Draft'}
              </button>
  
              <button
                onClick={onCancel}
                disabled={saving}
                className="flex items-center justify-center px-6 py-3 border border-gray-300 hover:bg-gray-50 disabled:opacity-50 text-gray-700 rounded-md font-medium transition-colors"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };
  
  export default BlogPostEditor;