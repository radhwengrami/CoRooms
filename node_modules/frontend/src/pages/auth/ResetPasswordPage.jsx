import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Building } from 'lucide-react';
import { Button } from '../../components/ui/Button';

const ResetPasswordPage = () => {
  const { token } = useParams();

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-blue-50 to-indigo-100 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full text-center space-y-8">
        <Link to="/" className="inline-flex items-center space-x-2">
          <div className="h-12 w-12 bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl flex items-center justify-center">
            <Building className="h-7 w-7 text-white" />
          </div>
          <span className="text-2xl font-bold text-gray-900">
            Immo<span className="text-primary-600">Pro</span>
          </span>
        </Link>

        <div className="bg-white rounded-xl shadow-xl p-8">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">
            Réinitialiser le mot de passe
          </h1>
          <p className="text-gray-600 mb-4">
            Token: {token}
          </p>
          <p className="text-gray-600 mb-8">
            Page en cours de développement...
          </p>
          
          <Link to="/login">
            <Button variant="outline" className="flex items-center mx-auto">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à la connexion
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
