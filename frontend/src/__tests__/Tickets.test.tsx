import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Tickets from '../../pages/Tickets';
import { I18nextProvider } from 'react-i18next';
import i18n from '../i18n';
import { UserProvider } from '../../components/UserContext';
import * as api from '../../services/api';
import { notify } from '../../components/NotificationToast';

jest.mock('../../services/api');
jest.mock('../../components/NotificationToast', () => ({
  ...jest.requireActual('../../components/NotificationToast'),
  notify: jest.fn()
}));

describe('Tickets UI', () => {
  beforeEach(() => {
    (api.fetchTickets as jest.Mock).mockResolvedValue({ data: [] });
  });

  it('renders ticket form and list', () => {
    render(
      <I18nextProvider i18n={i18n}>
        <UserProvider>
          <Tickets />
        </UserProvider>
      </I18nextProvider>
    );
    expect(screen.getByPlaceholderText(/title/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/description/i)).toBeInTheDocument();
  });

  it('shows toast when new ticket arrives', async () => {
    (api.fetchTickets as jest.Mock)
      .mockResolvedValueOnce({ data: [] })
      .mockResolvedValueOnce({ data: [{ _id: '1', title: 'T1', description: 'D', status: 'open', priority: 'medium' }] });
    render(
      <I18nextProvider i18n={i18n}>
        <UserProvider>
          <Tickets />
        </UserProvider>
      </I18nextProvider>
    );
    await waitFor(() => expect(notify).toHaveBeenCalled());
  });
});
