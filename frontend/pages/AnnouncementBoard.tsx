import React from 'react';
import { useTranslation } from 'react-i18next';

const AnnouncementBoard: React.FC = () => {
  const { t } = useTranslation();
  return (
    <div>
      <h1>{t('announcements')}</h1>
      <div>Announcements and updates will appear here.</div>
    </div>
  );
};

export default AnnouncementBoard;
