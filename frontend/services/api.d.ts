import { AxiosResponse } from 'axios';

export interface Ticket {
  _id: string;
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high';
  status: 'open' | 'in-progress' | 'resolved';
  user: string;
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
}

export function fetchTickets(params?: any): Promise<AxiosResponse<Ticket[]>>;
export function fetchTicket(id: string): Promise<AxiosResponse<Ticket>>;
export function createTicket(data: any): Promise<AxiosResponse<Ticket>>;
export function updateTicket(id: string, data: any): Promise<AxiosResponse<Ticket>>;
export function deleteTicket(id: string): Promise<AxiosResponse<any>>;