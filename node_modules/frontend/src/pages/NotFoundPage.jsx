import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { Button } from '../components/ui/Button';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-50 flex items-center justify-center px-4">
      <div className="text-center space-y-8 max-w-md">
        {/* 404 Illustration */}
        <div className="relative">
          <div className="text-9xl font-bold text-primary-200 select-none">
            404
          </div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Home className="h-16 w-16 text-primary-400 animate-bounce" />
          </div>
        </div>

        {/* Error Message */}
        <div className="space-y-4">
          <h1 className="text-3xl font-bold text-gray-900">
            Page Introuvable
          </h1>
          <p className="text-lg text-gray-600">
            Désolé, la page que vous recherchez n'existe pas ou a été déplacée.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button 
            onClick={() => window.history.back()}
            variant="outline"
            className="flex items-center"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Retour
          </Button>
          <Link to="/">
            <Button className="flex items-center">
              <Home className="h-4 w-4 mr-2" />
              Accueil
            </Button>
          </Link>
        </div>

        {/* Helpful Links */}
        <div className="pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-500 mb-4">
            Liens utiles :
          </p>
          <div className="flex flex-wrap gap-4 justify-center text-sm">
            <Link 
              to="/properties" 
              className="text-primary-600 hover:text-primary-700 underline"
            >
              Propriétés
            </Link>
            <Link 
              to="/contact" 
              className="text-primary-600 hover:text-primary-700 underline"
            >
              Contact
            </Link>
            <Link 
              to="/about" 
              className="text-primary-600 hover:text-primary-700 underline"
            >
              À propos
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NotFoundPage;
