import React, { ReactNode } from 'react';

interface Props {
  role: string;
  allowed: string[];
  children: ReactNode;
}

const RoleBased: React.FC<Props> = ({ role, allowed, children }) => {
  if (!allowed.includes(role)) return null;
  return <>{children}</>;
};

export default RoleBased;
