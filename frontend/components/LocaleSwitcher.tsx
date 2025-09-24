import React from 'react';
import { useTranslation } from 'react-i18next';

const LocaleSwitcher: React.FC = () => {
  const { i18n } = useTranslation();
  const changeLang = (e: React.ChangeEvent<HTMLSelectElement>) => {
    i18n.changeLanguage(e.target.value);
  };
  return (
    <select value={i18n.language} onChange={changeLang} style={{marginLeft: 12}}>
      <option value="en">EN</option>
      <option value="id">ID</option>
    </select>
  );
};

export default LocaleSwitcher;
