import React, { useState, useEffect } from 'react';
import { apiClient } from '../api/client';
import { SharedForumPost, SharedForumComment, SharedForumPostMedia, SharedUserProfile } from '../api/shared-config';
import { Button } from './ui/button';
import { MediaCarousel } from './MediaCarousel';
import { Tabs, TabsList, TabsTrigger, TabsContent } from './ui/tabs';

export function ContentModeration() {
  const [posts, setPosts] = useState<SharedForumPost[]>([]);
  const [comments, setComments] = useState<SharedForumComment[]>([]);
  const [media, setMedia] = useState<SharedForumPostMedia[]>([]);
  const [users, setUsers] = useState<SharedUserProfile[]>([]);
  const [selectedContent, setSelectedContent] = useState<any>(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());
  
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [postsData, commentsData, mediaData, usersData] = await Promise.all([
        apiClient.getForumPosts(),
        apiClient.getForumComments(),
        apiClient.getForumPostMedia(),
        apiClient.getUsers()
      ]);
      
      setPosts(postsData);
      setComments(commentsData);
      setMedia(mediaData);
      setUsers(usersData);
    } catch (error) {
      console.error('Error loading forum data:', error);
    } finally {
      setLoading(false);
    }
  };

  const isHikingRelated = (content: string): boolean => {
    const hikingKeywords = [
      'hike', 'hiking', 'trail', 'mountain', 'peak', 'summit', 'backpack',
      'camping', 'outdoor', 'nature', 'wilderness', 'trek', 'climb',
      'elevation', 'gear', 'boots', 'navigation', 'route', 'path'
    ];
    return hikingKeywords.some(keyword => 
      content.toLowerCase().includes(keyword)
    );
  };

  const getPostComments = (postId: string) => {
    return comments.filter(comment => comment.post_id === postId);
  };

  const getPostMedia = (postId: string) => {
    return media.filter(m => m.post_id === postId);
  };

  const getUserById = (userId: string) => {
    return users.find(user => user.id === userId);
  };

  const handleViewContent = (content: any) => {
    setSelectedContent(content);
    setShowModal(true);
  };

  const toggleItemSelection = (id: string) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedItems(newSelected);
  };

  const deletePost = async (postId: string) => {
    if (!confirm('Are you sure you want to delete this post and all its comments and media?')) return;
    
    try {
      const postMedia = getPostMedia(postId);
      await Promise.all(postMedia.map(m => apiClient.deleteForumPostMedia(m.id)));
      
      const postComments = getPostComments(postId);
      await Promise.all(postComments.map(c => apiClient.deleteForumComment(c.id)));
      
      await apiClient.deleteForumPost(postId);
      
      await loadData();
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Error deleting post. Please try again.');
    }
  };

  const deleteComment = async (commentId: string) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;
    
    try {
      await apiClient.deleteForumComment(commentId);
      await loadData();
    } catch (error) {
      console.error('Error deleting comment:', error);
      alert('Error deleting comment. Please try again.');
    }
  };

  const deleteMediaItem = async (mediaId: string) => {
    if (!confirm('Are you sure you want to delete this media?')) return;
    
    try {
      await apiClient.deleteForumPostMedia(mediaId);
      await loadData();
    } catch (error) {
      console.error('Error deleting media:', error);
      alert('Error deleting media. Please try again.');
    }
  };

  if (loading) {
    return (
      <div className="p-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-4"></div>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white p-6 rounded-lg border">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Transform posts to reported format
  const reportedPosts = posts.map(post => {
    const user = getUserById(post.user_id);
    const postComments = getPostComments(post.id);
    const postMedia = getPostMedia(post.id);
    const isNonHiking = !isHikingRelated(post.content + ' ' + post.title);
    
    return {
      id: post.id,
      content: post.content,
      title: post.title,
      author: user?.username || 'Unknown User',
      reporter: 'System',
      reason: isNonHiking ? 'Non-Hiking Content' : 'Review Required',
      status: 'Pending',
      date: new Date(post.created_at).toLocaleDateString(),
      hasMedia: postMedia.length > 0,
      category: post.category,
      comments: postComments,
      media: postMedia
    };
  });

  const reportedComments = comments.map(comment => {
    const user = getUserById(comment.user_id);
    const isNonHiking = !isHikingRelated(comment.content);
    
    return {
      id: comment.id,
      content: comment.content,
      author: user?.username || 'Unknown User',
      reporter: 'System',
      reason: isNonHiking ? 'Non-Hiking Content' : 'Review Required',
      status: 'Pending',
      date: new Date(comment.created_at).toLocaleDateString(),
      postId: comment.post_id
    };
  });

  const reportedMedia = media.map(mediaItem => {
    const post = posts.find(p => p.id === mediaItem.post_id);
    const user = getUserById(mediaItem.post_id);
    
    return {
      id: mediaItem.id,
      type: mediaItem.media_type,
      author: user?.username || 'Unknown User',
      reporter: 'System',
      reason: 'Review Required',
      status: 'Pending',
      date: new Date(mediaItem.created_at).toLocaleDateString(),
      url: mediaItem.media_url,
      postId: mediaItem.post_id,
      postTitle: post?.title || 'Unknown Post'
    };
  });

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="mb-2">Content Moderation</h1>
        <p className="text-[#757575]">Review and moderate reported posts, comments, and media</p>
      </div>

      <Tabs defaultValue="posts" className="space-y-6">
        <TabsList className="bg-white border border-[#E0E0E0] p-1 rounded-lg">
          <TabsTrigger value="posts" className="rounded-lg">
            Posts ({reportedPosts.filter(p => p.status === 'Pending').length})
          </TabsTrigger>
          <TabsTrigger value="comments" className="rounded-lg">
            Comments ({reportedComments.filter(c => c.status === 'Pending').length})
          </TabsTrigger>
          <TabsTrigger value="media" className="rounded-lg">
            Media ({reportedMedia.filter(m => m.status === 'Pending').length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="posts">
          <div className="bg-white rounded-xl shadow-sm border border-[#E0E0E0]">
            <div className="p-4 border-b border-[#E0E0E0] flex items-center justify-between">
              <h2>Reported Posts</h2>
              <div className="flex gap-2">
                <Button className="bg-[#4CAF50] hover:bg-[#45a049] text-white rounded-lg">
                  <CheckIcon className="w-4 h-4 mr-2" />
                  Approve Selected
                </Button>
                <Button className="bg-[#F44336] hover:bg-[#d32f2f] text-white rounded-lg">
                  <TrashIcon className="w-4 h-4 mr-2" />
                  Delete Selected
                </Button>
              </div>
            </div>
            <div className="divide-y divide-[#EEEEEE]">
              {reportedPosts.map((post) => (
                <div key={post.id} className="p-6 hover:bg-[#FAFAFA] transition-colors">
                  <div className="flex items-start gap-4">
                    <input 
                      type="checkbox" 
                      className="mt-1 rounded border-[#E0E0E0]"
                      checked={selectedItems.has(`post-${post.id}`)}
                      onChange={() => toggleItemSelection(`post-${post.id}`)}
                    />
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="text-[#000000] font-medium">{post.title}</p>
                          <p className="text-[#000000] mt-1">{post.content}</p>
                          <p className="text-[#757575] mt-1">
                            By <span className="text-[#3498db]">{post.author}</span> • Reported by {post.reporter} • {post.date}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full ${
                          post.status === 'Pending' ? 'bg-[#f39c12]/10 text-[#f39c12]' :
                          'bg-[#4CAF50]/10 text-[#4CAF50]'
                        }`}>
                          {post.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-3">
                        <span className="px-3 py-1 rounded-full bg-[#F44336]/10 text-[#F44336]">
                          {post.reason}
                        </span>
                        {post.hasMedia && (
                          <span className="flex items-center gap-1 text-[#757575]">
                            <ImageIcon className="w-4 h-4" />
                            Contains media
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button
                          onClick={() => handleViewContent(post)}
                          className="bg-[#3498db] hover:bg-[#2980b9] text-white rounded-lg"
                        >
                          <EyeIcon className="w-4 h-4 mr-2" />
                          View Full Post
                        </Button>
                        <Button className="bg-[#4CAF50] hover:bg-[#45a049] text-white rounded-lg">
                          Approve
                        </Button>
                        <Button 
                          onClick={() => deletePost(post.id)}
                          className="bg-[#F44336] hover:bg-[#d32f2f] text-white rounded-lg"
                        >
                          Delete & Warn User
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="comments">
          <div className="bg-white rounded-xl shadow-sm border border-[#E0E0E0]">
            <div className="p-4 border-b border-[#E0E0E0] flex items-center justify-between">
              <h2>Reported Comments</h2>
              <div className="flex gap-2">
                <Button className="bg-[#4CAF50] hover:bg-[#45a049] text-white rounded-lg">
                  <CheckIcon className="w-4 h-4 mr-2" />
                  Approve Selected
                </Button>
                <Button className="bg-[#F44336] hover:bg-[#d32f2f] text-white rounded-lg">
                  <TrashIcon className="w-4 h-4 mr-2" />
                  Delete Selected
                </Button>
              </div>
            </div>
            <div className="divide-y divide-[#EEEEEE]">
              {reportedComments.map((comment) => (
                <div key={comment.id} className="p-6 hover:bg-[#FAFAFA] transition-colors">
                  <div className="flex items-start gap-4">
                    <input 
                      type="checkbox" 
                      className="mt-1 rounded border-[#E0E0E0]"
                      checked={selectedItems.has(`comment-${comment.id}`)}
                      onChange={() => toggleItemSelection(`comment-${comment.id}`)}
                    />
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="text-[#000000]">{comment.content}</p>
                          <p className="text-[#757575] mt-1">
                            By <span className="text-[#3498db]">{comment.author}</span> • Reported by {comment.reporter} • {comment.date}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full ${
                          comment.status === 'Pending' ? 'bg-[#f39c12]/10 text-[#f39c12]' :
                          'bg-[#4CAF50]/10 text-[#4CAF50]'
                        }`}>
                          {comment.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-3">
                        <span className="px-3 py-1 rounded-full bg-[#F44336]/10 text-[#F44336]">
                          {comment.reason}
                        </span>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button className="bg-[#4CAF50] hover:bg-[#45a049] text-white rounded-lg">
                          Approve
                        </Button>
                        <Button 
                          onClick={() => deleteComment(comment.id)}
                          className="bg-[#F44336] hover:bg-[#d32f2f] text-white rounded-lg"
                        >
                          Delete & Warn User
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>

        <TabsContent value="media">
          <div className="bg-white rounded-xl shadow-sm border border-[#E0E0E0]">
            <div className="p-4 border-b border-[#E0E0E0] flex items-center justify-between">
              <h2>Reported Media</h2>
              <div className="flex gap-2">
                <Button className="bg-[#4CAF50] hover:bg-[#45a049] text-white rounded-lg">
                  <CheckIcon className="w-4 h-4 mr-2" />
                  Approve Selected
                </Button>
                <Button className="bg-[#F44336] hover:bg-[#d32f2f] text-white rounded-lg">
                  <TrashIcon className="w-4 h-4 mr-2" />
                  Delete Selected
                </Button>
              </div>
            </div>
            <div className="divide-y divide-[#EEEEEE]">
              {reportedMedia.map((mediaItem) => (
                <div key={mediaItem.id} className="p-6 hover:bg-[#FAFAFA] transition-colors">
                  <div className="flex items-start gap-4">
                    <input 
                      type="checkbox" 
                      className="mt-1 rounded border-[#E0E0E0]"
                      checked={selectedItems.has(`media-${mediaItem.id}`)}
                      onChange={() => toggleItemSelection(`media-${mediaItem.id}`)}
                    />
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <p className="text-[#000000]">{mediaItem.type} content from post: {mediaItem.postTitle}</p>
                          <p className="text-[#757575] mt-1">
                            By <span className="text-[#3498db]">{mediaItem.author}</span> • Reported by {mediaItem.reporter} • {mediaItem.date}
                          </p>
                        </div>
                        <span className={`px-3 py-1 rounded-full ${
                          mediaItem.status === 'Pending' ? 'bg-[#f39c12]/10 text-[#f39c12]' :
                          'bg-[#4CAF50]/10 text-[#4CAF50]'
                        }`}>
                          {mediaItem.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-3">
                        <span className="px-3 py-1 rounded-full bg-[#F44336]/10 text-[#F44336]">
                          {mediaItem.reason}
                        </span>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <Button 
                          onClick={() => handleViewContent(mediaItem)}
                          className="bg-[#3498db] hover:bg-[#2980b9] text-white rounded-lg"
                        >
                          <EyeIcon className="w-4 h-4 mr-2" />
                          View Media
                        </Button>
                        <Button className="bg-[#4CAF50] hover:bg-[#45a049] text-white rounded-lg">
                          Approve
                        </Button>
                        <Button 
                          onClick={() => deleteMediaItem(mediaItem.id)}
                          className="bg-[#F44336] hover:bg-[#d32f2f] text-white rounded-lg"
                        >
                          Delete & Warn User
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </TabsContent>
      </Tabs>

      {showModal && selectedContent && (
        <ContentViewModal 
          content={selectedContent} 
          onClose={() => setShowModal(false)} 
          postMedia={getPostMedia(selectedContent.id)}
        />
      )}
    </div>
  );
}

function ContentViewModal({ content, onClose, postMedia }: any) {
  // Transform media data for MediaCarousel
  const mediaItems = content.type === 'media' 
    ? [{ id: content.id, url: content.url, type: content.type }]
    : postMedia.map((item: any) => ({
        id: item.id,
        url: item.media_url,
        type: item.media_type
      }));

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4 animate-in fade-in">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-auto animate-in slide-in-from-bottom-4">
        <div className="p-6 border-b border-[#E0E0E0] flex items-center justify-between">
          <h2>View Full Content</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-[#FAFAFA] rounded-lg transition-colors"
          >
            <XIcon className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          <div className="bg-[#FAFAFA] rounded-lg p-6 mb-4">
            {content.title && <p className="text-[#000000] font-medium mb-2">{content.title}</p>}
            <p className="text-[#000000]">{content.content}</p>
            <p className="text-[#757575] mt-2">By {content.author} • {content.date}</p>
          </div>

          {/* Media Carousel */}
          <MediaCarousel media={mediaItems} className="mb-4" />

          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-[#FAFAFA] rounded-lg">
              <span className="text-[#757575]">Reporter:</span>
              <span>{content.reporter}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-[#FAFAFA] rounded-lg">
              <span className="text-[#757575]">Reason:</span>
              <span className="px-3 py-1 rounded-full bg-[#F44336]/10 text-[#F44336]">{content.reason}</span>
            </div>
            {mediaItems.length > 1 && (
              <div className="flex items-center justify-between p-3 bg-[#FAFAFA] rounded-lg">
                <span className="text-[#757575]">Media Files:</span>
                <span className="px-3 py-1 rounded-full bg-[#3498db]/10 text-[#3498db]">
                  {mediaItems.length} items
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="p-6 border-t border-[#E0E0E0] flex gap-3 justify-end">
          <Button
            onClick={onClose}
            className="bg-white hover:bg-[#FAFAFA] text-[#757575] border border-[#E0E0E0] rounded-lg"
          >
            Close
          </Button>
          <Button className="bg-[#4CAF50] hover:bg-[#45a049] text-white rounded-lg">
            Approve
          </Button>
          <Button className="bg-[#F44336] hover:bg-[#d32f2f] text-white rounded-lg">
            Delete & Warn User
          </Button>
        </div>
      </div>
    </div>
  );
}

function CheckIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M20 6 9 17l-5-5"/>
    </svg>
  );
}

function TrashIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M3 6h18"/>
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/>
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/>
    </svg>
  );
}

function EyeIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/>
      <circle cx="12" cy="12" r="3"/>
    </svg>
  );
}

function ImageIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>
      <circle cx="9" cy="9" r="2"/>
      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/>
    </svg>
  );
}

function XIcon(props: any) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
      <path d="M18 6 6 18"/>
      <path d="m6 6 12 12"/>
    </svg>
  );
}
