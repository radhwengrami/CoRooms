import React from 'react';
import { Link } from 'react-router-dom';
import { Building, Mail, Phone, MapPin, Facebook, Twitter, Instagram, Linkedin } from 'lucide-react';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Logo et Description */}
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2">
              <div className="h-8 w-8 bg-gradient-to-r from-primary-500 to-primary-600 rounded-lg flex items-center justify-center">
                <Building className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold">
                Immo<span className="text-primary-400">Pro</span>
              </span>
            </Link>
            <p className="text-gray-300 text-sm leading-relaxed">
              Votre partenaire de confiance pour tous vos projets immobiliers. 
              Trouvez la propriété de vos rêves ou gérez vos biens en toute simplicité.
            </p>
            <div className="flex space-x-4">
              <a 
                href="#" 
                className="text-gray-400 hover:text-primary-400 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a 
                href="#" 
                className="text-gray-400 hover:text-primary-400 transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a 
                href="#" 
                className="text-gray-400 hover:text-primary-400 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a 
                href="#" 
                className="text-gray-400 hover:text-primary-400 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Liens Rapides */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Liens Rapides</h3>
            <ul className="space-y-2">
              <li>
                <Link 
                  to="/" 
                  className="text-gray-300 hover:text-primary-400 transition-colors text-sm"
                >
                  Accueil
                </Link>
              </li>
              <li>
                <Link 
                  to="/properties" 
                  className="text-gray-300 hover:text-primary-400 transition-colors text-sm"
                >
                  Propriétés
                </Link>
              </li>
              <li>
                <Link 
                  to="/about" 
                  className="text-gray-300 hover:text-primary-400 transition-colors text-sm"
                >
                  À Propos
                </Link>
              </li>
              <li>
                <Link 
                  to="/contact" 
                  className="text-gray-300 hover:text-primary-400 transition-colors text-sm"
                >
                  Contact
                </Link>
              </li>
              <li>
                <Link 
                  to="/blog" 
                  className="text-gray-300 hover:text-primary-400 transition-colors text-sm"
                >
                  Blog
                </Link>
              </li>
            </ul>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Services</h3>
            <ul className="space-y-2">
              <li>
                <Link 
                  to="/services/vente" 
                  className="text-gray-300 hover:text-primary-400 transition-colors text-sm"
                >
                  Vente Immobilière
                </Link>
              </li>
              <li>
                <Link 
                  to="/services/location" 
                  className="text-gray-300 hover:text-primary-400 transition-colors text-sm"
                >
                  Location
                </Link>
              </li>
              <li>
                <Link 
                  to="/services/gestion" 
                  className="text-gray-300 hover:text-primary-400 transition-colors text-sm"
                >
                  Gestion Locative
                </Link>
              </li>
              <li>
                <Link 
                  to="/services/estimation" 
                  className="text-gray-300 hover:text-primary-400 transition-colors text-sm"
                >
                  Estimation Gratuite
                </Link>
              </li>
              <li>
                <Link 
                  to="/services/conseil" 
                  className="text-gray-300 hover:text-primary-400 transition-colors text-sm"
                >
                  Conseil Immobilier
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Contact</h3>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <MapPin className="h-4 w-4 text-primary-400 flex-shrink-0" />
                <span className="text-gray-300 text-sm">
                  123 Avenue Habib Bourguiba<br />
                  1000 Tunis, Tunisie
                </span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-4 w-4 text-primary-400 flex-shrink-0" />
                <a 
                  href="tel:+21612345678" 
                  className="text-gray-300 hover:text-primary-400 transition-colors text-sm"
                >
                  +216 12 345 678
                </a>
              </div>
              <div className="flex items-center space-x-3">
                <Mail className="h-4 w-4 text-primary-400 flex-shrink-0" />
                <a 
                  href="mailto:contact@immopro.tn" 
                  className="text-gray-300 hover:text-primary-400 transition-colors text-sm"
                >
                  contact@immopro.tn
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Séparateur */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-gray-400 text-sm">
              © {currentYear} ImmoPro. Tous droits réservés.
            </div>
            <div className="flex space-x-6">
              <Link 
                to="/privacy" 
                className="text-gray-400 hover:text-primary-400 transition-colors text-sm"
              >
                Politique de Confidentialité
              </Link>
              <Link 
                to="/terms" 
                className="text-gray-400 hover:text-primary-400 transition-colors text-sm"
              >
                Conditions d'Utilisation
              </Link>
              <Link 
                to="/cookies" 
                className="text-gray-400 hover:text-primary-400 transition-colors text-sm"
              >
                Cookies
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
