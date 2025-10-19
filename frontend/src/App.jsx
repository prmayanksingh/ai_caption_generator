import React, { useState, useEffect } from 'react'
import axios from 'axios'

const App = () => {
  const [selectedImage, setSelectedImage] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [caption, setCaption] = useState('')
  const [loading, setLoading] = useState(false)
  const [posted, setPosted] = useState(false)
  const [posts, setPosts] = useState([])
  const [loadingPosts, setLoadingPosts] = useState(true)

  useEffect(() => {
    // Ensure posts are fetched only when the component mounts
    let mounted = true
    
    const getPosts = async () => {
      try {
        const response = await axios.get('http://localhost:3000/api/post/profile')
        if (mounted) {
          // Ensure we're setting an array
          setPosts(Array.isArray(response.data) ? response.data : response.data.posts || [])
        }
      } catch (error) {
        console.error('Error fetching posts:', error)
        if (mounted) {
          setPosts([]) // Set empty array on error
        }
      } finally {
        if (mounted) {
          setLoadingPosts(false)
        }
      }
    }

    getPosts()

    // Cleanup function
    return () => {
      mounted = false
    }
  }, [])

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedImage(file)
      setImagePreview(URL.createObjectURL(file))
      setCaption('')
      setPosted(false)
    }
  }

  const generateCaption = async () => {
    if (!selectedImage) return

    setLoading(true)
    const formData = new FormData()
    formData.append('image', selectedImage)

    try {
      const response = await axios.post('http://localhost:3000/api/post/caption', formData)
      setCaption(response.data.caption)
    } catch (error) {
      console.error('Error generating caption:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchPosts = async () => {
    try {
      const response = await axios.get('http://localhost:3000/api/post/profile')
      // Ensure we're setting an array
      setPosts(Array.isArray(response.data) ? response.data : response.data.posts || [])
    } catch (error) {
      console.error('Error fetching posts:', error)
      setPosts([]) // Set empty array on error
    } finally {
      setLoadingPosts(false)
    }
  }

  const handlePost = async () => {
    if (!selectedImage || !caption) return

    setLoading(true)
    const formData = new FormData()
    formData.append('image', selectedImage)
    formData.append('caption', caption)

    try {
      await axios.post('http://localhost:3000/api/post', formData)
      setPosted(true)
      // Fetch updated posts
      fetchPosts()
      // Reset form after successful post
      setTimeout(() => {
        setSelectedImage(null)
        setImagePreview(null)
        setCaption('')
        setPosted(false)
      }, 2000)
    } catch (error) {
      console.error('Error posting:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="app-container">
      <div className="upload-section">
        <div className="upload-container">
          <h1>Create New Post</h1>
          
          <div className="image-upload">
            {imagePreview ? (
            <div className="preview-container">
              <img src={imagePreview} alt="Preview" className="image-preview" />
              <button 
                className="change-image" 
                onClick={() => document.getElementById('image-input').click()}
              >
                Change Image
              </button>
            </div>
          ) : (
            <div className="upload-box" onClick={() => document.getElementById('image-input').click()}>
              <i className="upload-icon">📁</i>
              <p>Click to upload an image</p>
            </div>
          )}
          <input
            type="file"
            id="image-input"
            accept="image/*"
            onChange={handleImageChange}
            style={{ display: 'none' }}
          />
        </div>

        {imagePreview && (
          <div className="caption-section">
            <button 
              className="generate-btn"
              onClick={generateCaption}
              disabled={loading || !selectedImage}
            >
              {loading ? 'Generating...' : 'Generate Caption'}
            </button>

            {caption && (
              <>
                <div className="caption-box">
                  <p>{caption}</p>
                </div>
                <button 
                  className="post-btn"
                  onClick={handlePost}
                  disabled={loading}
                >
                  {loading ? 'Posting...' : 'Post Image'}
                </button>
              </>
            )}
          </div>
        )}

        {posted && (
          <div className="success-message">
            Posted successfully!
          </div>
        )}
        </div>
      </div>

      <div className="posts-section">
        <h2>Posts</h2>
        {loadingPosts ? (
          <div className="loading">Loading posts...</div>
        ) : posts.length === 0 ? (
          <div className="no-posts">No posts yet</div>
        ) : (
          <div className="posts-grid">
            {posts.map((post) => (
              <div key={post._id} className="post-card">
                <img src={post.image} alt="Post" />
                <div className="post-caption">
                  <p>{post.caption}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default App