
import React from 'react';
import { useTranslation } from 'react-i18next';
import styled from 'styled-components';
import { useUser } from '../components/UserContext';
import RoleBased from '../components/RoleBased';

const Card = styled.div`
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.07);
  padding: 2rem;
  margin-bottom: 2rem;
`;

const StatGrid = styled.div`
  display: flex;
  gap: 2rem;
  margin-bottom: 2rem;
`;

const Timer = styled.div`
  font-size: 1.5rem;
  color: #e67e22;
`;


const Dashboard: React.FC = () => {
  const { t } = useTranslation();
  const { user } = useUser();
  // Placeholder stats
  const stats = [
    { label: t('messages'), value: 12 },
    { label: t('posts'), value: 8 },
    { label: t('activeUsers'), value: 3 }
  ];
  return (
    <div>
      <h1>{t('dashboard')}</h1>
      <StatGrid>
        {stats.map((s, i) => (
          <Card key={i}>
            <h2>{s.value}</h2>
            <p>{s.label}</p>
          </Card>
        ))}
        {/* Example: Only admins see this card */}
        <RoleBased role={user?.role || 'user'} allowed={['admin']}>
          <Card>
            <h2>Admin Only</h2>
            <p>System settings, user management, etc.</p>
          </Card>
        </RoleBased>
      </StatGrid>
      <Card>
        <h3>{t('slaCountdown')}</h3>
        <Timer>00:12:34</Timer>
      </Card>
    </div>
  );
};

export default Dashboard;
