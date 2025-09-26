import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Search, PenTool, User, Calendar, Folder, Tag, Edit, Trash2 } from 'lucide-react';
const BlogPostsList = ({ showOnlyUserPosts = false }) => {
    const [posts, setPosts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('');
    const [page, setPage] = useState(1);
    const { apiCall, isAuthenticated, user } = useAuth();
  
    const fetchPosts = async () => {
      try {
        setLoading(true);
        let url = '/blogposts';
        
        if (showOnlyUserPosts && isAuthenticated) {
          url = '/blogposts/my-posts';
        } else if (searchTerm) {
          url = `/blogposts/search?q=${encodeURIComponent(searchTerm)}`;
        } else if (selectedCategory) {
          url = `/blogposts/category/${selectedCategory}`;
        }
        
        url += `${url.includes('?') ? '&' : '?'}page=${page}&pageSize=10`;
  
        const response = await apiCall(url);
        setPosts(response.data || response);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
  
    const fetchCategories = async () => {
      try {
        const response = await apiCall('/categories');
        setCategories(response);
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
  
    useEffect(() => {
      fetchPosts();
    }, [page, selectedCategory, showOnlyUserPosts]);
  
    useEffect(() => {
      fetchCategories();
    }, []);
  
    const handleSearch = () => {
      setPage(1);
      fetchPosts();
    };
  
    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    };
  
    if (loading) {
      return (
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Loading posts...</span>
        </div>
      );
    }
  
    return (
      <div className="max-w-4xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            {showOnlyUserPosts ? 'My Blog Posts' : 'Latest Blog Posts'}
          </h1>
          
          {/* Search and Filter */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="flex-1 relative">
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search posts..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <Search className="absolute left-3 top-2.5 h-5 w-5 text-gray-400" />
              <button
                onClick={handleSearch}
                className="absolute right-2 top-1.5 px-3 py-1 bg-blue-600 text-white rounded text-sm hover:bg-blue-700"
              >
                Search
              </button>
            </div>
            
            <select
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setPage(1);
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>
        </div>
  
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}
  
        {posts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 mb-4">
              <PenTool className="h-16 w-16 mx-auto" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {showOnlyUserPosts ? 'No posts yet' : 'No posts found'}
            </h3>
            <p className="text-gray-600">
              {showOnlyUserPosts 
                ? 'Start writing your first blog post!'
                : searchTerm 
                  ? 'Try adjusting your search terms.'
                  : 'No blog posts available at the moment.'
              }
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {posts.map(post => (
              <article key={post.id} className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <h2 className="text-xl font-bold text-gray-900 mb-2 hover:text-blue-600 cursor-pointer">
                      {post.title}
                    </h2>
                    
                    <div className="flex items-center text-sm text-gray-500 mb-3">
                      <User className="h-4 w-4 mr-1" />
                      <span className="mr-4">{post.authorName || post.authorUsername}</span>
                      <Calendar className="h-4 w-4 mr-1" />
                      <span className="mr-4">{formatDate(post.publishedAt || post.createdAt)}</span>
                      {post.categoryName && (
                        <>
                          <Folder className="h-4 w-4 mr-1" />
                          <span>{post.categoryName}</span>
                        </>
                      )}
                    </div>
  
                    {post.excerpt && (
                      <p className="text-gray-600 mb-4 line-clamp-3">{post.excerpt}</p>
                    )}
  
                    {post.tags && post.tags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {post.tags.map(tag => (
                          <span
                            key={tag.id}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                          >
                            <Tag className="h-3 w-3 mr-1" />
                            {tag.name}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
  
                  {showOnlyUserPosts && (
                    <div className="flex items-center space-x-2 ml-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        post.isPublished 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {post.isPublished ? 'Published' : 'Draft'}
                      </span>
                      <button className="p-2 text-gray-400 hover:text-blue-600 transition-colors">
                        <Edit className="h-4 w-4" />
                      </button>
                      <button className="p-2 text-gray-400 hover:text-red-600 transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
  
                <div className="flex justify-between items-center">
                  <button className="text-blue-600 hover:text-blue-700 font-medium text-sm">
                    Read more →
                  </button>
                  
                  {post.commentsCount > 0 && (
                    <span className="text-sm text-gray-500">
                      {post.commentsCount} comment{post.commentsCount !== 1 ? 's' : ''}
                    </span>
                  )}
                </div>
              </article>
            ))}
  
            {/* Pagination */}
            <div className="flex justify-center space-x-2 mt-8">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="px-4 py-2 bg-blue-600 text-white rounded-md">
                Page {page}
              </span>
              <button
                onClick={() => setPage(page + 1)}
                disabled={posts.length < 10}
                className="px-4 py-2 border border-gray-300 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };
  export default BlogPostsList;