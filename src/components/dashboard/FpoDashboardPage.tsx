import React from 'react';
import { DashboardLayout } from './DashboardLayout';
import FpoDashboard from './FpoDashboard';

const FpoDashboardPage: React.FC = () => (
  <DashboardLayout role="fpo">
    <FpoDashboard />
  </DashboardLayout>
);

export default FpoDashboardPage;
