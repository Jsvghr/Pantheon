import React, { createContext, useContext, useState, ReactNode } from 'react';

export type UserRole = 'admin' | 'moderator' | 'user';

interface User {
  id: string;
  username: string;
  role: UserRole;
}

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
}

const UserContext = createContext<UserContextType>({ user: null, setUser: () => {} });

export const useUser = () => useContext(UserContext);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>({ id: '1', username: 'admin', role: 'admin' }); // TODO: Replace with real auth
  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
};
