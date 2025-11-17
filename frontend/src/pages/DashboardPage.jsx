import React from 'react';
import { BarChart3 } from 'lucide-react';

const DashboardPage = () => {
  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <BarChart3 className="h-16 w-16 text-primary-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-4">
            Tableau de Bord
          </h1>
          <p className="text-lg text-gray-600">
            Page en cours de développement...
          </p>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
