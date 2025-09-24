
import React from 'react';
import { useTranslation } from 'react-i18next';

import BlogList from '../components/BlogList';
import BlogActions from '../components/BlogActions';

const Blog: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div>
      <h1>{t('blog')}</h1>
      <BlogActions onCreate={() => alert('Show create post modal')} />
      <BlogList />
    </div>
  );
};

export default Blog;
