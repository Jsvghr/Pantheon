import React from 'react';
import { useUser } from './UserContext';

interface Props {
  postAuthorId: string;
  onEdit: () => void;
  onDelete: () => void;
}

const BlogEditActions: React.FC<Props> = ({ postAuthorId, onEdit, onDelete }) => {
  const { user } = useUser();
  if (!user) return null;
  // Admins can edit/delete all, moderators only their own
  if (user.role === 'admin' || (user.role === 'moderator' && user.id === postAuthorId)) {
    return (
      <span style={{marginLeft:8}}>
        <button onClick={onEdit}>Edit</button>
        <button onClick={onDelete} style={{marginLeft:4}}>Delete</button>
      </span>
    );
  }
  return null;
};

export default BlogEditActions;
