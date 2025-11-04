import React from 'react';
import { useAuth } from '../context/AuthContext';
import TicketList from './TicketList';

const AdminDashboard = ({ tickets, users, onStatusUpdate }) => {
  const { user } = useAuth();

  const totalTickets = tickets.length;
  const openTickets = tickets.filter(t => t.status === 'open').length;
  const inProgressTickets = tickets.filter(t => t.status === 'in-progress').length;
  const resolvedTickets = tickets.filter(t => t.status === 'resolved').length;
  const closedTickets = tickets.filter(t => t.status === 'closed').length;
  
  const totalUsers = users.length;
  const adminUsers = users.filter(u => (u.role?.trim() || u.role) === 'admin').length;
  const supportUsers = users.filter(u => (u.role?.trim() || u.role) === 'support').length;
  const regularUsers = users.filter(u => (u.role?.trim() || u.role) === 'user').length;

  return (
    <div>
      <div className="mb-4">
        <h1><i className="fas fa-crown"></i> Admin Dashboard</h1>
        <p className="text-muted">
          Welcome, {user.username}! You can manage users and update ticket status.
        </p>
      </div>

      <div className="card mb-4">
        <div className="card-header">
          <h5 className="mb-0"><i className="fas fa-tools"></i> Admin Capabilities</h5>
        </div>
        <div className="card-body">
          <div className="row">
            <div className="col-md-6">
              <h6><i className="fas fa-ticket-alt"></i> Ticket Management:</h6>
              <ul>
                <li><i className="fas fa-check text-success"></i> View all tickets in the system</li>
                <li><i className="fas fa-check text-success"></i> Update status of any ticket</li>
                <li><i className="fas fa-check text-success"></i> Monitor ticket progress and analytics</li>
              </ul>
            </div>
            <div className="col-md-6">
              <h6><i className="fas fa-users"></i> User Management:</h6>
              <ul>
                <li><i className="fas fa-check text-success"></i> View all users and their roles</li>
                <li><i className="fas fa-check text-success"></i> Change user roles (User ↔ Support ↔ Admin)</li>
                <li><i className="fas fa-check text-success"></i> Delete users (except other admins)</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-md-3 col-sm-6 col-xs-12 mb-3">
          <div className="card text-center">
            <div className="card-body">
              <h3 className="text-primary">{totalTickets}</h3>
              <p className="text-muted mb-0"><i className="fas fa-ticket-alt"></i> Total Tickets</p>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6 col-xs-12 mb-3">
          <div className="card text-center">
            <div className="card-body">
              <h3 className="text-success">{openTickets}</h3>
              <p className="text-muted mb-0"><i className="fas fa-circle"></i> Open Tickets</p>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6 col-xs-12 mb-3">
          <div className="card text-center">
            <div className="card-body">
              <h3 className="text-warning">{inProgressTickets}</h3>
              <p className="text-muted mb-0"><i className="fas fa-clock"></i> In Progress</p>
            </div>
          </div>
        </div>
        <div className="col-md-3 col-sm-6 col-xs-12 mb-3">
          <div className="card text-center">
            <div className="card-body">
              <h3 className="text-info">{totalUsers}</h3>
              <p className="text-muted mb-0"><i className="fas fa-users"></i> Total Users</p>
            </div>
          </div>
        </div>
      </div>

      <div className="row mb-4">
        <div className="col-md-6 mb-3">
          <div className="card">
            <div className="card-header">
              <h6 className="mb-0"><i className="fas fa-chart-pie"></i> Ticket Status Distribution</h6>
            </div>
            <div className="card-body">
              <div className="mb-2">
                <span className="badge bg-success me-2">Open</span>
                <span>{openTickets} tickets</span>
              </div>
              <div className="mb-2">
                <span className="badge bg-warning me-2">In Progress</span>
                <span>{inProgressTickets} tickets</span>
              </div>
              <div className="mb-2">
                <span className="badge bg-info me-2">Resolved</span>
                <span>{resolvedTickets} tickets</span>
              </div>
              <div>
                <span className="badge bg-secondary me-2">Closed</span>
                <span>{closedTickets} tickets</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="col-md-6 mb-3">
          <div className="card">
            <div className="card-header">
              <h6 className="mb-0"><i className="fas fa-user-friends"></i> User Role Distribution</h6>
            </div>
            <div className="card-body">
              <div className="mb-2">
                <span className="badge bg-primary me-2">Users</span>
                <span>{regularUsers} accounts</span>
              </div>
              <div className="mb-2">
                <span className="badge bg-warning me-2">Support</span>
                <span>{supportUsers} staff</span>
              </div>
              <div>
                <span className="badge bg-danger me-2">Admins</span>
                <span>{adminUsers} administrators</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-4">
        <h5 className="mb-3"><i className="fas fa-ticket-alt"></i> All Tickets - Change Status</h5>
        <TicketList
          tickets={tickets}
          currentUser={user}
          onStatusUpdate={onStatusUpdate}
          onEdit={null}
          onDelete={null}
        />
      </div>
      <style>{`
        .text-success {
          color: var(--success);
        }
        .text-warning {
          color: var(--warning);
        }
        .text-primary {
          color: var(--primary);
        }
        .text-info {
          color: var(--info);
        }
        .mb-0 {
          margin-bottom: 0;
        }
        .mb-2 {
          margin-bottom: 0.5rem;
        }
        .mb-3 {
          margin-bottom: 1rem;
        }
        .col-xs-12 {
          flex: 0 0 100%;
          max-width: 100%;
        }
        .col-sm-6 {
          flex: 0 0 50%;
          max-width: 50%;
        }
        @media (max-width: 576px) {
          .col-sm-6 {
            flex: 0 0 100%;
            max-width: 100%;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
