

import React, { useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchTickets, createTicket, updateTicket } from '../services/api';
import { useUser } from '../components/UserContext';
import { notify } from '../components/NotificationToast';

const Tickets: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useUser();
  const [tickets, setTickets] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [search, setSearch] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ title: '', description: '', priority: 'medium' });
  const [submitting, setSubmitting] = useState(false);
  const [sort, setSort] = useState<string>('date');
  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>({});


  const prevTicketCount = useRef<number>(0);
  const loadTickets = () => {
    setLoading(true);
    fetchTickets({
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(search ? { search } : {}),
      ...(sort === 'priority' ? { sort: 'priority' } : sort === 'date_asc' ? { sort: 'date_asc' } : {})
    })
      .then((res: { data: any[] }) => {
        setTickets(res.data);
        if (prevTicketCount.current && res.data.length > prevTicketCount.current) {
          notify(t('newTicketNotification'));
        }
        prevTicketCount.current = res.data.length;
      })
      .catch(() => setError(t('errorLoading')))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadTickets();
    const interval = setInterval(loadTickets, 10000); // Poll every 10s
    return () => clearInterval(interval);
  }, [statusFilter, search, sort]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await createTicket(form);
      setForm({ title: '', description: '', priority: 'medium' });
      loadTickets();
    } catch {
      setError(t('errorLoading'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <h1>{t('tickets')}</h1>
      <form onSubmit={handleSubmit} style={{marginBottom:24}}>
        <input name="title" value={form.title} onChange={handleChange} placeholder={t('title')} required />
        <textarea name="description" value={form.description} onChange={handleChange} placeholder={t('description')} required />
        <select name="priority" value={form.priority} onChange={handleChange}>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>
        <button type="submit" disabled={submitting}>{t('submit')}</button>
      </form>

      {/* Filter, search, and sort UI */}
      <div style={{marginBottom:16, display:'flex', gap:8, alignItems:'center'}}>
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="">{t('allStatuses') || 'All Statuses'}</option>
          <option value="open">{t('open')}</option>
          <option value="in-progress">{t('in-progress')}</option>
          <option value="resolved">{t('resolved')}</option>
        </select>
        <input
          type="text"
          placeholder={t('searchTickets') || 'Search tickets'}
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <label>{t('sortBy') || 'Sort by'}:</label>
        <select value={sort} onChange={e => setSort(e.target.value)}>
          <option value="date">{t('date')}</option>
          <option value="date_asc">{t('date')} ↑</option>
          <option value="priority">{t('priority')}</option>
        </select>
      </div>

      {loading ? <div>{t('loading')}</div> : error ? <div>{error}</div> : (
        <ul>
          {tickets.map(ticket => {
            const isOwner = user && ticket.user === user.id;
            const isAdmin = user && user.role === 'admin';
            const isModerator = user && user.role === 'moderator';
            // Badge color for priority
            const priorityColors: any = {
              low: '#b3e5fc',
              medium: '#fff59d',
              high: '#ffab91',
              critical: '#e57373'
            };
            return (
              <li key={ticket._id} style={{marginBottom:24, border:'1px solid #eee', borderRadius:8, padding:12}}>
                <div style={{display:'flex', alignItems:'center', gap:8}}>
                  <b>{ticket.title}</b>
                  <span style={{background:priorityColors[ticket.priority], color:'#222', borderRadius:4, padding:'2px 8px', fontWeight:600}}>
                    {t('priorityBadge')}: {t(ticket.priority)}
                  </span>
                  <span style={{background:'#e0e0e0', borderRadius:4, padding:'2px 8px', fontWeight:600}}>
                    {t(ticket.status)}
                  </span>
                </div>
                <div style={{margin:'8px 0'}}>{ticket.description}</div>
                {/* Assign history */}
                {ticket.assignHistory && ticket.assignHistory.length > 0 && (
                  <div style={{fontSize:12, color:'#666', marginBottom:4}}>
                    <b>{t('assignHistory')}:</b>
                    <ul style={{margin:0, paddingLeft:16}}>
                      {ticket.assignHistory.map((h: any, idx: number) => (
                        <li key={idx}>
                          {h.from ? `From ${h.from}` : 'Unassigned'} → {h.to} @ {new Date(h.at).toLocaleString()}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {/* Comments */}
                <div style={{margin:'8px 0'}}>
                  <b>{t('comments')}:</b>
                  <ul style={{margin:0, paddingLeft:16}}>
                    {ticket.comments && ticket.comments.length > 0 ? ticket.comments.map((c: any, idx: number) => (
                      <li key={idx}><span style={{fontWeight:500}}>{c.user}</span>: {c.text} <span style={{fontSize:11, color:'#888'}}>({new Date(c.at).toLocaleString()})</span></li>
                    )) : <li style={{color:'#aaa'}}>{t('noComments') || 'No comments yet.'}</li>}
                  </ul>
                  {/* Add comment UI */}
                  <form style={{marginTop:4, display:'flex', gap:4}} onSubmit={async e => {
                    e.preventDefault();
                    if (!commentInputs[ticket._id]) {
                      return;
                    }
                    await updateTicket(ticket._id, { comment: commentInputs[ticket._id] });
                    setCommentInputs(inputs => ({ ...inputs, [ticket._id]: '' }));
                    loadTickets();
                  }}>
                    <input
                      type="text"
                      value={commentInputs[ticket._id] || ''}
                      onChange={e => setCommentInputs(inputs => ({ ...inputs, [ticket._id]: e.target.value }))}
                      placeholder={t('addComment')}
                      style={{flex:1, fontSize:13}}
                    />
                    <button type="submit" style={{fontSize:13}}>{t('addComment')}</button>
                  </form>
                </div>
                {/* Admin: assign/change status */}
                {isAdmin && (
                  <>
                    <form style={{display:'inline'}} onSubmit={async e => {
                      e.preventDefault();
                      const assignedTo = prompt(t('assignTicket') + ':');
                      if (assignedTo) {
                        await updateTicket(ticket._id, { assignedTo });
                        loadTickets();
                      }
                    }}>
                      <button type="submit">{t('assignTicket')}</button>
                    </form>
                    <form style={{display:'inline',marginLeft:8}} onSubmit={async e => {
                      e.preventDefault();
                      const status = prompt(t('changeStatus') + ' (open/in-progress/resolved):', ticket.status);
                      if (status) {
                        await updateTicket(ticket._id, { status });
                        loadTickets();
                      }
                    }}>
                      <button type="submit">{t('changeStatus')}</button>
                    </form>
                  </>
                )}
                {/* Moderator: update (e.g., add note/comment) */}
                {isModerator && isOwner && (
                  <form style={{display:'inline'}} onSubmit={async e => {
                    e.preventDefault();
                    const description = prompt(t('updateTicket') + ':', ticket.description);
                    if (description && description !== ticket.description) {
                      await updateTicket(ticket._id, { description });
                      loadTickets();
                    }
                  }}>
                    <button type="submit">{t('updateTicket')}</button>
                  </form>
                )}
                {/* User: update own ticket only (e.g., add comment) */}
                {user && user.role === 'user' && isOwner && (
                  <form style={{display:'inline'}} onSubmit={async e => {
                    e.preventDefault();
                    const description = prompt(t('updateTicket') + ':', ticket.description);
                    if (description && description !== ticket.description) {
                      await updateTicket(ticket._id, { description });
                      loadTickets();
                    }
                  }}>
                    <button type="submit">{t('updateTicket')}</button>
                  </form>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};

export default Tickets;
