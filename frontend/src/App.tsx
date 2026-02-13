import { useState,useEffect } from 'react';
import { BrowserRouter as Router,Routes,Route,useNavigate,useParams } from 'react-router-dom';
import { FaSearch,FaCamera,FaFish,FaSun,FaMoon,FaWater,FaFilter,FaThermometerHalf,FaLeaf,FaPlus,FaEdit,FaTrash,FaArrowLeft,FaHeart,FaShare } from 'react-icons/fa';
import './App.css';

interface FishCategory {
  id: number;
  name: string;
  description: string;
  imageUrl: string;
}

interface CareGuide {
  fish: string;
  tankSize: string;
  filter: string;
  waterParams: { pH: string; ammonia: string; nitrite: string; nitrate: string };
  feeding: string;
  breeding: string;
  oxygenation: string;
}

function Home() {
  const [categories,setCategories]=useState<FishCategory[]>([]);
  const [searchTerm,setSearchTerm]=useState('');
  const [darkMode,setDarkMode]=useState(false);
  const [showAddForm,setShowAddForm]=useState(false);
  const [editingCategory,setEditingCategory]=useState<FishCategory|null>(null);
  const [newCategory,setNewCategory]=useState({ name: '',description: '',imageUrl: '' });
  const [isSubmitting,setIsSubmitting]=useState(false);
  const [formError,setFormError]=useState('');
  const [uploadProgress,setUploadProgress]=useState(0);
  const [showImageLibrary,setShowImageLibrary]=useState(false);
  const [uploadedImages,setUploadedImages]=useState<string[]>([]);
  const [isLoadingImages,setIsLoadingImages]=useState(false);
  const navigate=useNavigate();

  const fetchUploadedImages=() => {
    setIsLoadingImages(true);
    fetch('/api/images')
      .then(res => res.json())
      .then(data => {
        if (data.code === 200 && data.data) {
          setUploadedImages(data.data);
        }
      })
      .catch(err => console.error('Fetch images error:', err))
      .finally(() => setIsLoadingImages(false));
  };

  const handleShowImageLibrary=() => {
    fetchUploadedImages();
    setShowImageLibrary(true);
  };

  const handleDeleteImage=async (filename: string) => {
    if (!confirm('确定删除这张图片吗？')) return;
    
    try {
      const response = await fetch(`/api/images/${filename}`, { method: 'DELETE' });
      const data = await response.json();
      if (data.code === 200) {
        setUploadedImages(prev => prev.filter(img => img !== filename));
      } else {
        alert(data.message || '删除失败');
      }
    } catch (err) {
      console.error('Delete image error:', err);
      alert('删除失败');
    }
  };

  const handleCopyImageUrl=(url: string) => {
    navigator.clipboard.writeText(url);
    alert('图片链接已复制到剪贴板');
  };

  const handleSelectImage=(url: string) => {
    setNewCategory(prev => ({ ...prev, imageUrl: url }));
    setShowImageLibrary(false);
  };

  const handleImageUpload=async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploadProgress(10);
    try {
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      setUploadProgress(80);

      if (response.ok) {
        const data = await response.json();
        console.log('Upload success, image URL:', data.url);
        // Update state with new image URL
        setNewCategory(prev => {
          const updated = { ...prev, imageUrl: data.url };
          console.log('Updated newCategory:', updated);
          return updated;
        });
        setUploadProgress(100);
        setTimeout(() => setUploadProgress(0), 500);
      } else {
        const errorData = await response.json();
        setFormError(errorData.message || '图片上传失败');
        setUploadProgress(0);
      }
    } catch (error) {
      console.error('Upload error:', error);
      setFormError('图片上传失败，请重试');
      setUploadProgress(0);
    }
  };

  const removeImage=(e: React.MouseEvent) => {
    e.stopPropagation();
    setNewCategory({ ...newCategory, imageUrl: '' });
  };

  useEffect(() => {
    fetchCategories();
  },[]);

  const fetchCategories=() => {
    fetch('/api/categories', { cache: 'no-store' })
      .then(res => res.json())
      .then(data => {
        console.log('API Response:', data);
        setCategories(data.data.data || data.data || []);
      })
      .catch(err => console.error('Fetch error:', err));
  };

  const handleIdentify=() => {
    fetch('/api/identify',{ method: 'POST' })
      .then(res => res.json())
      .then(data => alert(`识别结果: ${data.identified}`));
  };

  const toggleDarkMode=() => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  const handleAddCategory=() => {
    if (!newCategory.name.trim()) {
      setFormError('请输入鱼类名称');
      return;
    }
    setIsSubmitting(true);
    setFormError('');
    fetch('/api/categories',{
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCategory),
    })
      .then(res => res.json())
      .then(data => {
        if (data.code === 200 || data.code === 201) {
          fetchCategories();
          setNewCategory({ name: '',description: '',imageUrl: '' });
          setShowAddForm(false);
        } else {
          setFormError(data.message || '添加失败');
        }
      })
      .catch(err => {
        setFormError('网络错误，请重试');
        console.error('Add error:', err);
      })
      .finally(() => setIsSubmitting(false));
  };

  const handleEditCategory=(category: FishCategory) => {
    setEditingCategory(category);
    setNewCategory({ name: category.name,description: category.description,imageUrl: category.imageUrl });
    setShowAddForm(true);
    setFormError('');
  };

  const handleUpdateCategory=() => {
    if(!editingCategory) return;
    if (!newCategory.name.trim()) {
      setFormError('请输入鱼类名称');
      return;
    }
    setIsSubmitting(true);
    setFormError('');
    console.log('Sending update data:', newCategory);
    const updateData = { ...newCategory };
    fetch(`/api/categories/${editingCategory.id}`,{
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData),
    })
      .then(res => res.json())
      .then(data => {
        console.log('Update response:', data);
        if (data.code === 200) {
          // Force refresh categories
          setNewCategory({ name: '',description: '',imageUrl: '' });
          setShowAddForm(false);
          setEditingCategory(null);
          // Force reload page data
          window.location.reload();
        } else {
          setFormError(data.message || '更新失败');
        }
      })
      .catch(err => {
        setFormError('网络错误，请重试');
        console.error('Update error:', err);
      })
      .finally(() => setIsSubmitting(false));
  };

  const handleDeleteCategory=(id: number, name: string) => {
    if(confirm(`确定删除"${name}"吗？此操作不可恢复。`)) {
      fetch(`/api/categories/${id}`,{ method: 'DELETE' })
        .then(res => res.json())
        .then(data => {
          if (data.code === 200) {
            fetchCategories();
          } else {
            alert(data.message || '删除失败');
          }
        })
        .catch(err => {
          console.error('Delete error:', err);
          alert('网络错误，删除失败');
        });
    }
  };

  const filteredCategories=categories.filter(cat =>
    cat.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={ `min-h-screen transition-all duration-500 ${darkMode? 'dark':''}` }>
      <div className="container mx-auto px-4 py-8 max-w-7xl">
        {/* Header */ }
        <header className="text-center mb-12">
          <div className="flex justify-center items-center mb-6">
            <FaFish className="text-6xl text-blue-500 mr-4 animate-pulse" />
            <div>
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                观赏鱼百科
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 mt-2">
                探索水族世界的美丽与智慧
              </p>
            </div>
          </div>
        </header>

        {/* Controls */ }
        <div className="flex flex-col md:flex-row justify-center items-center gap-4 mb-12">
          <div className="relative w-full max-w-md">
            <input
              type="text"
              placeholder="搜索鱼类..."
              value={ searchTerm }
              onChange={ (e) => setSearchTerm(e.target.value) }
              className="w-full pl-4 pr-12 py-3 rounded-xl bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 border border-gray-200 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 transition-all"
              aria-label="搜索鱼类"
            />
            <FaSearch className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 z-10 w-5 h-5" />
          </div>
          <button
            onClick={ handleIdentify }
            className="flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600 text-white rounded-xl transition-all transform hover:scale-105 shadow-lg"
            aria-label="图片识别"
          >
            <FaCamera />
            图片识别
          </button>
          <button
            onClick={ () => setShowAddForm(true) }
            className="flex items-center gap-2 px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white rounded-xl transition-all transform hover:scale-105 shadow-lg"
            aria-label="添加鱼类"
          >
            <FaPlus />
            添加鱼类
          </button>
          <button
            onClick={ handleShowImageLibrary }
            className="flex items-center gap-2 px-6 py-3 bg-purple-500 hover:bg-purple-600 text-white rounded-xl transition-all transform hover:scale-105 shadow-lg"
            aria-label="图片库"
          >
            <FaCamera />
            图片库
          </button>
          <button
            onClick={ toggleDarkMode }
            className="p-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
            aria-label={ darkMode? '切换到浅色模式':'切换到深色模式' }
          >
            { darkMode? <FaSun />:<FaMoon /> }
          </button>
        </div>

        {/* Add/Edit Form */ }
        { showAddForm&&(
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md w-full shadow-2xl">
              <h2 className="text-2xl font-bold mb-6 text-gray-800 dark:text-white">
                { editingCategory? '编辑鱼类':'添加新鱼类' }
              </h2>
              {formError && (
                <div className="mb-4 p-3 bg-red-100 dark:bg-red-900/30 border border-red-400 text-red-700 dark:text-red-300 rounded-lg text-sm">
                  {formError}
                </div>
              )}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    鱼类名称 <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    placeholder="请输入鱼类名称"
                    value={ newCategory.name }
                    onChange={ (e) => {
                      setNewCategory({ ...newCategory,name: e.target.value });
                      setFormError('');
                    } }
                    className="w-full px-4 py-3 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    aria-label="鱼类名称"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    描述
                  </label>
                  <textarea
                    placeholder="请输入鱼类描述"
                    value={ newCategory.description }
                    onChange={ (e) => setNewCategory({ ...newCategory,description: e.target.value }) }
                    className="w-full h-32 px-4 py-3 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                    aria-label="鱼类描述"
                    disabled={isSubmitting}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    鱼类图片
                  </label>
                  <div className="space-y-3">
                    {newCategory.imageUrl ? (
                      <div className="relative">
                        <img
                          src={newCategory.imageUrl}
                          alt="鱼类预览"
                          className="w-full h-48 object-cover rounded-lg border border-gray-200 dark:border-gray-600"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect fill="%23f3f4f6" width="200" height="200"/><text fill="%239ca3af" font-family="sans-serif" font-size="14" x="50%" y="50%" text-anchor="middle" dy=".3em">图片加载失败</text></svg>';
                          }}
                        />
                        <button
                          onClick={removeImage}
                          className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors z-10"
                          title="删除图片"
                          type="button"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                          </svg>
                        </button>
                        <label className="absolute bottom-2 left-2 px-3 py-1.5 bg-black/50 text-white text-sm rounded-lg cursor-pointer hover:bg-black/70 transition-colors">
                          更换图片
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleImageUpload}
                            className="hidden"
                            disabled={isSubmitting}
                          />
                        </label>
                      </div>
                    ) : (
                      <div className="relative border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-6 text-center hover:border-blue-500 transition-colors">
                        <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                          <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                          点击或拖拽上传图片
                        </p>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-500">
                          支持 JPG, PNG, GIF 格式 (最大5MB)
                        </p>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                          disabled={isSubmitting}
                        />
                      </div>
                    )}
                    {uploadProgress > 0 && uploadProgress < 100 && (
                      <div className="w-full bg-gray-200 rounded-full h-2.5">
                        <div
                          className="bg-blue-500 h-2.5 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                    )}
                    <input
                      type="text"
                      placeholder="或输入图片链接"
                      value={ newCategory.imageUrl }
                      onChange={ (e) => {
                        setNewCategory({ ...newCategory,imageUrl: e.target.value });
                        setFormError('');
                      } }
                      className="w-full px-4 py-3 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      aria-label="图片链接"
                      disabled={isSubmitting}
                    />
                  </div>
                </div>
                <div className="flex gap-3 pt-4">
                  <button
                    onClick={ editingCategory? handleUpdateCategory:handleAddCategory }
                    disabled={isSubmitting}
                    type="button"
                    className="flex-1 px-4 py-3 bg-blue-500 hover:bg-blue-600 disabled:bg-blue-400 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                  >
                    {isSubmitting && (
                      <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                    )}
                    {editingCategory? (isSubmitting? '更新中...':'更新') : (isSubmitting? '添加中...':'添加')}
                  </button>
                  <button
                    onClick={ () => {
                      setShowAddForm(false);
                      setEditingCategory(null);
                      setNewCategory({ name: '',description: '',imageUrl: '' });
                      setFormError('');
                    } }
                    disabled={isSubmitting}
                    type="button"
                    className="flex-1 px-4 py-3 bg-gray-500 hover:bg-gray-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors"
                  >
                    取消
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) }

        {/* Image Library Modal */ }
        { showImageLibrary&&(
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-4xl w-full shadow-2xl max-h-[80vh] overflow-hidden flex flex-col">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white">
                  图片库
                </h2>
                <button
                  onClick={ () => setShowImageLibrary(false) }
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <svg className="w-6 h-6 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              {/* Upload Area */ }
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  上传新图片
                </label>
                <div className="relative border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-4 text-center hover:border-blue-500 transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    disabled={isSubmitting}
                  />
                  {uploadProgress > 0 && uploadProgress < 100 ? (
                    <div className="py-4">
                      <div className="w-full bg-gray-200 rounded-full h-2.5 mb-2">
                        <div
                          className="bg-blue-500 h-2.5 rounded-full transition-all duration-300"
                          style={{ width: `${uploadProgress}%` }}
                        ></div>
                      </div>
                      <p className="text-sm text-gray-500">上传中... {uploadProgress}%</p>
                    </div>
                  ) : (
                    <div className="py-4">
                      <svg className="mx-auto h-10 w-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 48 48">
                        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        点击或拖拽上传图片 (JPG, PNG, GIF, WebP, 最大5MB)
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* Image Grid */ }
              <div className="flex-1 overflow-auto">
                {isLoadingImages ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                  </div>
                ) : uploadedImages.length === 0 ? (
                  <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    暂无图片，点击上方上传
                  </div>
                ) : (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {uploadedImages.map((filename, index) => (
                      <div key={`${filename}-${index}`} className="relative group">
                        <img
                          src={`http://localhost:3001/uploads/${filename}`}
                          alt={`图片 ${index + 1}`}
                          className="w-full h-32 object-cover rounded-lg border border-gray-200 dark:border-gray-600"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 200 200"><rect fill="%23f3f4f6" width="200" height="200"/><text fill="%239ca3af" font-family="sans-serif" font-size="14" x="50%" y="50%" text-anchor="middle" dy=".3em">图片加载失败</text></svg>';
                          }}
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg flex items-center justify-center gap-2">
                          <button
                            onClick={ () => handleCopyImageUrl(`http://localhost:3001/uploads/${filename}`) }
                            className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
                            title="复制链接"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                            </svg>
                          </button>
                          <button
                            onClick={ () => handleSelectImage(`http://localhost:3001/uploads/${filename}`) }
                            className="p-2 bg-green-500 text-white rounded-full hover:bg-green-600 transition-colors"
                            title="选择"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                            </svg>
                          </button>
                          <button
                            onClick={ () => handleDeleteImage(filename) }
                            className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                            title="删除"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        ) }

        {/* Categories Grid */ }
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          { filteredCategories.map(cat => (
            <div
              key={ cat.id }
              className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all transform hover:scale-105 border border-gray-100 dark:border-gray-700 cursor-pointer group"
              onClick={ () => navigate(`/fish/${cat.name}`) }
              role="button"
              tabIndex={ 0 }
              onKeyDown={ (e) => e.key==='Enter'&&navigate(`/fish/${cat.name}`) }
              aria-label={ `查看 ${cat.name} 的详情` }
            >
              <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                <button
                  onClick={ (e) => { e.stopPropagation(); handleEditCategory(cat); } }
                  className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 transition-colors"
                  aria-label={ `编辑 ${cat.name}` }
                >
                  <FaEdit size={ 12 } />
                </button>
                <button
                  onClick={ (e) => { e.stopPropagation(); handleDeleteCategory(cat.id, cat.name); } }
                  className="p-2 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  aria-label={ `删除 ${cat.name}` }
                >
                  <FaTrash size={ 12 } />
                </button>
              </div>
              {cat.imageUrl ? (
                <div className="relative">
                  <img
                    src={`${cat.imageUrl}?t=${Date.now()}`}
                    alt={cat.name}
                    className="w-full h-40 object-cover rounded-lg mb-4"
                    onLoad={(e) => console.log('Image loaded:', cat.imageUrl)}
                    onError={(e) => {
                      console.log('Image failed to load:', cat.imageUrl);
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              ) : (
                <div className="text-5xl mb-4 text-center">🐠</div>
              )}
              <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2 text-center">{ cat.name }</h2>
              <p className="text-gray-600 dark:text-gray-300 text-sm text-center line-clamp-3">{ cat.description }</p>
              <div className="mt-4 text-center">
                <span className="text-blue-500 hover:text-blue-600 transition-colors font-medium">
                  查看详情 →
                </span>
              </div>
            </div>
          )) }
        </div>
      </div>
    </div>
  );
}

function FishDetail() {
  const { fishName }=useParams<{ fishName: string }>();
  const [careGuide,setCareGuide]=useState<CareGuide|null>(null);
  const [fishImageUrl,setFishImageUrl]=useState<string>('');
  const [darkMode,setDarkMode]=useState(false);
  const navigate=useNavigate();

  useEffect(() => {
    if(fishName) {
      // Fetch care guide
      fetch(`/api/care/${fishName}`)
        .then(res => res.json())
        .then(data => {
          console.log('Care API Response:', data);
          if (data.code === 200 && data.data) {
            setCareGuide(data.data);
          }
        })
        .catch(err => console.error('Care fetch error:', err));

      // Fetch fish category to get image
      fetch('/api/categories')
        .then(res => res.json())
        .then(data => {
          if (data.code === 200 && data.data) {
            const categories = data.data.data || data.data;
            const category = categories.find((c: FishCategory) => c.name === fishName);
            if (category && category.imageUrl) {
              setFishImageUrl(category.imageUrl);
            }
          }
        })
        .catch(err => console.error('Category fetch error:', err));
    }
  },[fishName]);

  const toggleDarkMode=() => {
    setDarkMode(!darkMode);
    document.documentElement.classList.toggle('dark');
  };

  if(!careGuide) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-300">加载中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={ `min-h-screen transition-all duration-500 ${darkMode? 'dark':''}` }>
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */ }
        <header className="mb-8">
          <button
            onClick={ () => navigate('/') }
            className="flex items-center gap-2 text-blue-500 hover:text-blue-600 transition-colors mb-4"
            aria-label="返回首页"
          >
            <FaArrowLeft />
            返回首页
          </button>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-800 dark:text-white mb-2">
                { fishName }
              </h1>
              <p className="text-lg text-gray-600 dark:text-gray-300">
                专业的养护指南
              </p>
            </div>
            <div className="flex gap-2">
              <button className="p-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-all">
                <FaHeart />
              </button>
              <button className="p-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-all">
                <FaShare />
              </button>
              <button
                onClick={ toggleDarkMode }
                className="p-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
                aria-label={ darkMode? '切换到浅色模式':'切换到深色模式' }
              >
                { darkMode? <FaSun />:<FaMoon /> }
              </button>
            </div>
          </div>
        </header>

        {/* Content */ }
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Fish Image */ }
          <div className="bg-gray-100 dark:bg-gray-700 rounded-2xl p-8 flex items-center justify-center">
            {fishImageUrl ? (
              <img
                src={fishImageUrl}
                alt={fishName}
                className="w-full h-auto max-h-96 object-cover rounded-lg shadow-lg"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400"><rect fill="%23f3f4f6" width="400" height="400"/><text fill="%239ca3af" font-family="sans-serif" font-size="24" x="50%" y="50%" text-anchor="middle" dy=".3em">图片加载失败</text></svg>';
                }}
              />
            ) : (
              <div className="text-center">
                <div className="text-8xl mb-4">🐠</div>
                <p className="text-gray-500 dark:text-gray-400">暂无图片</p>
                <p className="text-sm text-gray-400 dark:text-gray-500 mt-2">
                  可以在编辑页面添加图片
                </p>
              </div>
            )}
          </div>

          {/* Details */ }
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <FaWater className="text-blue-500 text-xl" />
                <h3 className="text-xl font-semibold text-gray-800 dark:text-white">鱼缸大小</h3>
              </div>
              <p className="text-gray-600 dark:text-gray-300">{ careGuide.tankSize }</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <FaFilter className="text-green-500 text-xl" />
                <h3 className="text-xl font-semibold text-gray-800 dark:text-white">过滤器</h3>
              </div>
              <p className="text-gray-600 dark:text-gray-300">{ careGuide.filter }</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <FaThermometerHalf className="text-red-500 text-xl" />
                <h3 className="text-xl font-semibold text-gray-800 dark:text-white">水质参数</h3>
              </div>
              <div className="space-y-2">
                <p className="text-gray-600 dark:text-gray-300"><strong>pH:</strong> { careGuide.waterParams.pH }</p>
                <p className="text-gray-600 dark:text-gray-300"><strong>氨氮:</strong> { careGuide.waterParams.ammonia }</p>
                <p className="text-gray-600 dark:text-gray-300"><strong>亚硝酸盐:</strong> { careGuide.waterParams.nitrite }</p>
                <p className="text-gray-600 dark:text-gray-300"><strong>硝酸盐:</strong> { careGuide.waterParams.nitrate }</p>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
              <div className="flex items-center gap-3 mb-4">
                <FaLeaf className="text-yellow-500 text-xl" />
                <h3 className="text-xl font-semibold text-gray-800 dark:text-white">喂食</h3>
              </div>
              <p className="text-gray-600 dark:text-gray-300">{ careGuide.feeding }</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">繁殖</h3>
              <p className="text-gray-600 dark:text-gray-300">{ careGuide.breeding }</p>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg">
              <h3 className="text-xl font-semibold text-gray-800 dark:text-white mb-4">打氧气</h3>
              <p className="text-gray-600 dark:text-gray-300">{ careGuide.oxygenation }</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={ <Home /> } />
        <Route path="/fish/:fishName" element={ <FishDetail /> } />
      </Routes>
    </Router>
  );
}

export default App;
