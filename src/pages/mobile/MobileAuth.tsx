
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function MobileAuth() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    name: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const navigate = useNavigate();

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    setTimeout(() => {
      setIsLoading(false);
      navigate('/mobile/home');
    }, 2000);
  };

  const handleSocialLogin = (provider: string) => {
    navigate('/mobile/home');
  };

  return (
    <div className="fixed inset-0 bg-white">
      <div className="h-full flex flex-col">
        {/* Header */}
        <div className="pt-14 pb-8 px-8">
          <button
            onClick={() => navigate(-1)}
            className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center"
          >
            <i className="ri-arrow-left-line text-gray-700 text-xl"></i>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 px-8 space-y-8">
          {/* Title */}
          <div className="space-y-3">
            <h1 className="text-3xl font-bold text-gray-900">
              {isLogin ? 'Login to Your\nAccount' : 'Create Your\nAccount'}
            </h1>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {!isLogin && (
              <div className="space-y-2">
                <input
                  type="text"
                  placeholder="Full Name"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-6 py-4 text-gray-900 placeholder-gray-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all"
                  required
                />
              </div>
            )}

            <div className="space-y-2">
              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-6 py-4 text-gray-900 placeholder-gray-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all"
                required
              />
            </div>

            <div className="space-y-2">
              <input
                type="password"
                placeholder="Password"
                value={formData.password}
                onChange={(e) => handleInputChange('password', e.target.value)}
                className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-6 py-4 text-gray-900 placeholder-gray-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all"
                required
              />
            </div>

            {!isLogin && (
              <div className="space-y-2">
                <input
                  type="password"
                  placeholder="Confirm Password"
                  value={formData.confirmPassword}
                  onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-2xl px-6 py-4 text-gray-900 placeholder-gray-500 focus:border-red-500 focus:ring-2 focus:ring-red-500/20 transition-all"
                  required
                />
              </div>
            )}

            {isLogin && (
              <div className="flex items-center justify-between">
                <label className="flex items-center space-x-3">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-5 h-5 text-red-500 border-gray-300 rounded focus:ring-red-500"
                  />
                  <span className="text-gray-700 font-medium">Remember me</span>
                </label>
                
                <button
                  type="button"
                  className="text-red-500 font-semibold hover:text-red-600 transition-colors"
                >
                  Forgot Password?
                </button>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-red-500 hover:bg-red-600 disabled:bg-red-300 text-white font-semibold py-4 rounded-2xl transition-colors shadow-lg"
            >
              {isLoading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>{isLogin ? 'Signing in...' : 'Creating...'}</span>
                </div>
              ) : (
                <span>{isLogin ? 'Sign in' : 'Sign up'}</span>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center space-x-4">
            <div className="flex-1 h-px bg-gray-300"></div>
            <span className="text-gray-500 font-medium">or continue with</span>
            <div className="flex-1 h-px bg-gray-300"></div>
          </div>

          {/* Social Login */}
          <div className="flex justify-center space-x-6">
            <button
              onClick={() => handleSocialLogin('facebook')}
              className="w-20 h-20 bg-blue-50 hover:bg-blue-100 rounded-2xl flex items-center justify-center transition-colors"
            >
              <i className="ri-facebook-fill text-blue-600 text-2xl"></i>
            </button>
            
            <button
              onClick={() => handleSocialLogin('google')}
              className="w-20 h-20 bg-red-50 hover:bg-red-100 rounded-2xl flex items-center justify-center transition-colors"
            >
              <i className="ri-google-fill text-red-600 text-2xl"></i>
            </button>
            
            <button
              onClick={() => handleSocialLogin('apple')}
              className="w-20 h-20 bg-gray-100 hover:bg-gray-200 rounded-2xl flex items-center justify-center transition-colors"
            >
              <i className="ri-apple-fill text-gray-900 text-2xl"></i>
            </button>
          </div>

          {/* Switch Mode */}
          <div className="text-center pb-8">
            <p className="text-gray-600">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-red-500 font-semibold hover:text-red-600 transition-colors"
              >
                {isLogin ? 'Sign up' : 'Sign in'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
