import React, { useState } from 'react';
import Swal from 'sweetalert2';
import { usersAPI } from '../utils/api';

const UserManagement = ({ users, onUsersUpdate }) => {
  const [loading, setLoading] = useState({});
  const [error, setError] = useState('');

  const handleRoleUpdate = async (userId, newRole) => {
    setLoading(prev => ({ ...prev, [userId]: true }));
    try {
      await usersAPI.updateRole(userId, newRole);
      await onUsersUpdate();
      setError('');
      await Swal.fire({
        icon: 'success',
        title: 'Success!',
        text: 'User role updated successfully',
        timer: 2000,
        showConfirmButton: false
      });
    } catch (error) {
      console.error('Error updating user role:', error);
      const errorMessage = error.response?.data?.message || 'Unknown error';
      setError(errorMessage);
      await Swal.fire({
        icon: 'error',
        title: 'Error',
        text: 'Failed to update user role: ' + errorMessage
      });
    } finally {
      setLoading(prev => ({ ...prev, [userId]: false }));
    }
  };

  const handleDeleteUser = async (userId, username) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: `Do you want to delete user "${username}"? This action cannot be undone.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Yes, delete it!'
    });

    if (result.isConfirmed) {
      try {
        await usersAPI.delete(userId);
        await onUsersUpdate();
        setError('');
        await Swal.fire({
          icon: 'success',
          title: 'Deleted!',
          text: 'User has been deleted.',
          timer: 2000,
          showConfirmButton: false
        });
      } catch (error) {
        console.error('Error deleting user:', error);
        const errorMessage = error.response?.data?.message || 'Unknown error';
        setError(errorMessage);
        await Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Failed to delete user: ' + errorMessage
        });
      }
    }
  };

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin': return '#dc3545';
      case 'support': return '#ffc107';
      case 'user': return '#28a745';
      default: return '#6c757d';
    }
  };

  return (
    <div className="card">
      <div className="card-header">
        <h4><i className="fas fa-users-cog"></i> User Management</h4>
        <p className="text-muted">Manage user roles and permissions</p>
      </div>
      
      <div className="card-body">
        {error && (
          <div className="alert alert-error mb-3">
            {error}
          </div>
        )}

        {users.length === 0 ? (
          <div className="text-center" style={{ padding: '2rem' }}>
            <p><i className="fas fa-inbox"></i> No users found.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th><i className="fas fa-user"></i> Username</th>
                  <th><i className="fas fa-envelope"></i> Email</th>
                  <th><i className="fas fa-user-tag"></i> Role</th>
                  <th><i className="fas fa-calendar"></i> Created At</th>
                  <th><i className="fas fa-cog"></i> Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => {
                  const userRole = user.role?.trim() || user.role;
                  return (
                    <tr key={user._id}>
                      <td>
                        <strong><i className="fas fa-user-circle"></i> {user.username}</strong>
                      </td>
                      <td>{user.email}</td>
                      <td>
                        <select
                          value={userRole}
                          onChange={(e) => handleRoleUpdate(user._id, e.target.value)}
                          className="form-control role-select"
                          style={{ border: `2px solid ${getRoleColor(userRole)}` }}
                          disabled={loading[user._id]}
                        >
                          <option value="user">User</option>
                          <option value="support">Support</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>
                        <i className="fas fa-clock"></i> {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td>
                        <button
                          onClick={() => handleDeleteUser(user._id, user.username)}
                          className="btn btn-danger btn-sm"
                          disabled={userRole === 'admin' || loading[user._id]}
                          title={userRole === 'admin' ? 'Cannot delete admin users' : 'Delete user'}
                        >
                          {loading[user._id] ? (
                            <i className="fas fa-spinner fa-spin"></i>
                          ) : (
                            <i className="fas fa-trash"></i>
                          )} Delete
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <style>{`
        .role-select {
          width: auto;
          min-width: 120px;
        }
        @media (max-width: 768px) {
          .table {
            font-size: 0.875rem;
          }
          .table th,
          .table td {
            padding: 0.5rem;
          }
          .role-select {
            min-width: 100px;
            font-size: 0.875rem;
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
            min-width: 100px;
          }
        }
      `}</style>
    </div>
  );
};

export default UserManagement;
