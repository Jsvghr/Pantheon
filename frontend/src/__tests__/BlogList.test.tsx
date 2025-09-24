import React from 'react';
import { render, screen } from '@testing-library/react';
import BlogList from '../../components/BlogList';
import { I18nextProvider } from 'react-i18next';
import i18n from '../i18n';
import { UserProvider } from '../../components/UserContext';

test('renders blog list skeleton', () => {
  render(
    <I18nextProvider i18n={i18n}>
      <UserProvider>
        <BlogList />
      </UserProvider>
    </I18nextProvider>
  );
  expect(screen.getAllByRole('presentation').length).toBeGreaterThan(0);
});
