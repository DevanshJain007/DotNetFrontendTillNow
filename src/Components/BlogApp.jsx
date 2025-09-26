import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import BlogPostsList from './BlogPostsList';
import Navigation from './Navigation';
import LoginForm from './Login';
import RegisterForm from './Register';

 const BlogApp = () => {
    const [currentView, setCurrentView] = useState('home');
    const [showAuth, setShowAuth] = useState(null);
    const { loading } = useAuth();
  
    if (loading) {
      return (
        <div className="min-h-screen flex items-center justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      );
    }
  
    const renderView = () => {
      switch (currentView) {
        case 'home':
        case 'posts':
          return <BlogPostsList />;
        case 'my-posts':
          return <BlogPostsList showOnlyUserPosts={true} />;
        case 'create-post':
          return (
            <div className="max-w-4xl mx-auto text-center py-12">
              <h2 className="text-2xl font-bold mb-4">Create New Post</h2>
              <p className="text-gray-600">Post creation form coming next...</p>
            </div>
          );
        case 'manage':
          return (
            <div className="max-w-4xl mx-auto text-center py-12">
              <h2 className="text-2xl font-bold mb-4">Manage Categories & Tags</h2>
              <p className="text-gray-600">Management interface coming next...</p>
            </div>
          );
        default:
          return <BlogPostsList />;
      }
    };
  
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation 
          currentView={currentView}
          setCurrentView={setCurrentView}
          setShowAuth={setShowAuth}
        />
  
        <main className="py-8 px-4">
          {renderView()}
        </main>
  
        {showAuth === 'login' && (
          <LoginForm
            onSwitchToRegister={() => setShowAuth('register')}
            onClose={() => setShowAuth(null)}
          />
        )}
  
        {showAuth === 'register' && (
          <RegisterForm
            onSwitchToLogin={() => setShowAuth('login')}
            onClose={() => setShowAuth(null)}
          />
        )}
      </div>
    );
  };
  export default BlogApp;