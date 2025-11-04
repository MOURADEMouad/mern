import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return '#dc3545';
      case 'support': return '#ffc107';
      default: return '#6c757d';
    }
  };

  return (
    <nav className="navbar">
      <div className="container">
        <div className="navbar-content">
          <Link to="/dashboard" className="navbar-brand">
            <i className="fas fa-ticket-alt"></i> Ticketing System
          </Link>
          
          {user && (
            <div className="navbar-menu">
              <div className="user-info">
                <span className="user-name">
                  <i className="fas fa-user"></i> Welcome, {user.username}
                </span>
                <span 
                  className="user-role"
                  style={{ backgroundColor: getRoleColor(user.role) }}
                >
                  {user.role}
                </span>
              </div>
              <button 
                onClick={handleLogout}
                className="btn btn-danger btn-sm"
              >
                <i className="fas fa-sign-out-alt"></i> Logout
              </button>
            </div>
          )}
        </div>
      </div>

      <style>{`
        .navbar {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          padding: 1rem 0;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }
        
        .navbar-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 1rem;
        }
        
        .navbar-brand {
          color: white;
          text-decoration: none;
          font-size: 1.5rem;
          font-weight: bold;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .navbar-brand i {
          font-size: 1.3rem;
        }
        
        .navbar-menu {
          display: flex;
          align-items: center;
          gap: 1.5rem;
          flex-wrap: wrap;
        }
        
        .user-info {
          display: flex;
          align-items: center;
          gap: 1rem;
          color: white;
          flex-wrap: wrap;
        }
        
        .user-name {
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 0.5rem;
        }
        
        .user-role {
          padding: 0.25rem 0.75rem;
          border-radius: 20px;
          font-size: 0.875rem;
          font-weight: 600;
          color: white;
          text-transform: capitalize;
        }

        @media (max-width: 768px) {
          .navbar-content {
            flex-direction: column;
            align-items: flex-start;
          }
          
          .navbar-menu {
            width: 100%;
            justify-content: space-between;
          }
          
          .navbar-brand {
            font-size: 1.2rem;
          }
        }

        @media (max-width: 480px) {
          .user-info {
            flex-direction: column;
            align-items: flex-start;
            gap: 0.5rem;
          }
          
          .navbar-menu {
            flex-direction: column;
            align-items: stretch;
          }
          
          .navbar-menu .btn {
            width: 100%;
          }
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
