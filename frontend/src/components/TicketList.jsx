import React from 'react';

const TicketList = ({ tickets, currentUser, onEdit, onDelete, onStatusUpdate }) => {
  const canEditTicket = (ticket) => {
    if (!currentUser) return false;
    const userRole = currentUser.role?.trim() || currentUser.role;
    if (userRole === 'user' && ticket.userId && ticket.userId._id === currentUser.id) {
      return true;
    }
    return false;
  };

  const canDeleteTicket = (ticket) => {
    if (!currentUser) return false;
    const userRole = currentUser.role?.trim() || currentUser.role;
    if (userRole === 'user' && ticket.userId && ticket.userId._id === currentUser.id) {
      return true;
    }
    return false;
  };

  const canUpdateStatus = (ticket) => {
    if (!currentUser) {
      return false;
    }
    const role = currentUser.role?.trim() || currentUser.role;
    return role === 'admin' || role === 'support';
  };

  const getStatusOptions = () => {
    return ['open', 'in-progress', 'resolved', 'closed'];
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open': return '#28a745';
      case 'in-progress': return '#ffc107';
      case 'resolved': return '#17a2b8';
      case 'closed': return '#6c757d';
      default: return '#6c757d';
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  if (tickets.length === 0) {
    return (
      <div className="card">
        <div className="card-body text-center" style={{ padding: '3rem' }}>
          <h5><i className="fas fa-inbox"></i> No tickets found</h5>
          <p className="text-muted">
            {(() => {
              const role = currentUser?.role?.trim() || currentUser?.role;
              return role === 'user' 
                ? "Create your first ticket to get started!" 
                : "No tickets have been created yet.";
            })()}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h4><i className="fas fa-list"></i> All Tickets</h4>
        <p className="text-muted">
          {(() => {
            const role = currentUser?.role?.trim() || currentUser?.role;
            if (role === 'user') return 'You can create, edit, and delete your own tickets';
            if (role === 'support') return 'You can view all tickets and update their status';
            if (role === 'admin') return 'You can view all tickets, update status, and manage users';
            return '';
          })()}
        </p>
      </div>
      <div className="card-body">
        <div className="table-responsive">
          <table className="table">
            <thead>
              <tr>
                <th>Title & Description</th>
                <th>Status</th>
                <th>Created By</th>
                <th>Created At</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map(ticket => (
                <tr key={ticket._id}>
                  <td>
                    <div>
                      <strong className="ticket-title">{ticket.title}</strong>
                      <div className="ticket-description">
                        {ticket.description.length > 100 
                          ? `${ticket.description.substring(0, 100)}...` 
                          : ticket.description
                        }
                      </div>
                    </div>
                  </td>
                  
                  <td>
                    <div className="d-flex align-items-center gap-2">
                      {(() => {
                        const userRole = currentUser?.role?.trim() || currentUser?.role;
                        const isAdminOrSupport = userRole === 'admin' || userRole === 'support';
                        
                        if (isAdminOrSupport) {
                          return (
                            <select
                              value={ticket.status}
                              onChange={(e) => {
                                onStatusUpdate(ticket._id, e.target.value);
                              }}
                              className="form-control status-select"
                            >
                              {getStatusOptions().map(option => (
                                <option key={option} value={option}>
                                  {option.charAt(0).toUpperCase() + option.slice(1).replace('-', ' ')}
                                </option>
                              ))}
                            </select>
                          );
                        } else {
                          return (
                            <span 
                              className="status-badge"
                              style={{ backgroundColor: getStatusColor(ticket.status) }}
                            >
                              {ticket.status}
                            </span>
                          );
                        }
                      })()}
                    </div>
                  </td>
                  
                  <td>
                    <div>
                      <strong><i className="fas fa-user"></i> {ticket.userId?.username || 'Unknown'}</strong>
                      <div className="text-muted user-email">
                        {ticket.userId?.email || 'No email'}
                      </div>
                    </div>
                  </td>
                  
                  <td>
                    <div className="ticket-date">
                      <i className="fas fa-calendar"></i> {formatDate(ticket.createdAt)}
                    </div>
                  </td>
                  
                  <td>
                    <div className="d-flex gap-2 flex-wrap">
                      {canEditTicket(ticket) && (
                        <button
                          onClick={() => onEdit(ticket)}
                          className="btn btn-warning btn-sm"
                          title="Edit ticket"
                        >
                          <i className="fas fa-edit"></i> Edit
                        </button>
                      )}
                      
                      {canDeleteTicket(ticket) && (
                        <button
                          onClick={() => onDelete(ticket._id)}
                          className="btn btn-danger btn-sm"
                          title="Delete ticket"
                        >
                          <i className="fas fa-trash"></i> Delete
                        </button>
                      )}
                      
                      {currentUser && (currentUser.role === 'admin' || currentUser.role === 'support') && !canEditTicket(ticket) && !canDeleteTicket(ticket) && (
                        <span className="text-muted view-only-text">
                          <i className="fas fa-info-circle"></i> Use dropdown to change status
                        </span>
                      )}
                      
                      {currentUser && currentUser.role === 'user' && !canEditTicket(ticket) && !canDeleteTicket(ticket) && (
                        <span className="text-muted view-only-text">
                          <i className="fas fa-eye"></i> View only
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <style>{`
        .ticket-title {
          font-size: 1.1rem;
        }
        .ticket-description {
          font-size: 0.875rem;
          color: #6c757d;
          margin-top: 0.25rem;
          line-height: 1.4;
        }
        .status-select {
          width: auto;
          min-width: 160px;
          font-size: 0.875rem;
          padding: 0.5rem 0.75rem;
          border: 2px solid #007bff;
          border-radius: 6px;
          cursor: pointer;
          background-color: white;
          font-weight: 500;
        }
        .user-email {
          font-size: 0.875rem;
        }
        .ticket-date {
          font-size: 0.875rem;
        }
        .view-only-text {
          font-size: 0.875rem;
          font-style: italic;
        }
        @media (max-width: 768px) {
          .table {
            font-size: 0.875rem;
          }
          .table th,
          .table td {
            padding: 0.5rem;
          }
          .status-select {
            min-width: 120px;
            font-size: 0.75rem;
          }
          .ticket-title {
            font-size: 1rem;
          }
          .ticket-description {
            font-size: 0.75rem;
          }
        }
        @media (max-width: 576px) {
          .table-responsive {
            display: block;
            width: 100%;
            overflow-x: auto;
            -webkit-overflow-scrolling: touch;
          }
          .table th,
          .table td {
            white-space: nowrap;
            min-width: 120px;
          }
        }
      `}</style>
    </div>
  );
};

export default TicketList;
