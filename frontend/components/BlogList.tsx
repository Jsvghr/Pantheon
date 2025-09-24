
import React, { useEffect, useState } from 'react';
import axios from 'axios';
import styled from 'styled-components';
import { useTranslation } from 'react-i18next';
import BlogEditActions from './BlogEditActions';
import { useUser } from './UserContext';

const List = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
`;
const PostCard = styled.div`
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
  padding: 1.5rem;
`;
const Skeleton = styled.div`
  background: #eee;
  height: 2.5rem;
  border-radius: 8px;
  margin-bottom: 1rem;
`;


const BlogList: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useUser();
  const [posts, setPosts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    axios.get(`/api/blog?status=published&locale=${i18n.language}`)
      .then(res => setPosts(res.data))
      .catch(() => setError(t('errorLoading')))
      .finally(() => setLoading(false));
  }, [i18n.language, t]);

  if (loading) return <List>{Array(3).fill(0).map((_,i) => <Skeleton key={i} />)}</List>;
  if (error) return <div>{error}</div>;
  if (!posts.length) return <div>{t('noPosts')}</div>;

  return (
    <List>
      {posts.map(post => (
        <PostCard key={post._id}>
          <h2>{post.title}
            <BlogEditActions
              postAuthorId={post.author?._id || ''}
              onEdit={() => alert('Edit post ' + post._id)}
              onDelete={() => alert('Delete post ' + post._id)}
            />
          </h2>
          <div>{post.content.slice(0, 200)}{post.content.length > 200 ? '...' : ''}</div>
          <div style={{fontSize: '0.9em', color: '#888'}}>
            {t('by')} {post.author?.username || '-'} | {new Date(post.publishedAt || post.createdAt).toLocaleString()}
          </div>
        </PostCard>
      ))}
    </List>
  );
};

export default BlogList;
