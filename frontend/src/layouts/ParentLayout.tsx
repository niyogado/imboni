import React from 'react';
import { Outlet } from 'react-router-dom';

const ParentLayout: React.FC = () => {
  return (
    <div className="layout-wrapper">
      <h2>Parent Layout</h2>
      <Outlet />
    </div>
  );
};

export default ParentLayout;