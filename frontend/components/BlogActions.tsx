import React from 'react';
import { useUser } from './UserContext';
import { useTranslation } from 'react-i18next';

interface Props {
  onCreate?: () => void;
}

const BlogActions: React.FC<Props> = ({ onCreate }) => {
  const { user } = useUser();
  const { t } = useTranslation();
  if (!user || !['admin', 'moderator'].includes(user.role)) return null;
  return (
    <div style={{marginBottom:16}}>
      <button onClick={onCreate}>{t('createPost')}</button>
    </div>
  );
};

export default BlogActions;
