import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { useAuth } from '../context/AuthContext';
import { ticketsAPI, usersAPI } from '../utils/api';
import Navbar from '../components/Navbar';
import TicketForm from '../components/TicketForm';
import TicketList from '../components/TicketList';
import UserManagement from '../components/UserManagement';
import AdminDashboard from '../components/AdminDashboard';

const Dashboard = () => {
    const { user, isAdmin } = useAuth();
    const [tickets, setTickets] = useState([]);
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('tickets');
    const [showTicketForm, setShowTicketForm] = useState(false);
    const [editingTicket, setEditingTicket] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        const userRole = user?.role?.trim() || user?.role;
        if (user && (isAdmin || userRole === 'admin') && activeTab === 'tickets' && !loading) {
            setActiveTab('overview');
        }
    }, [isAdmin, user, loading, activeTab]);

    const fetchTickets = async () => {
        try {
            setLoading(true);
            const response = await ticketsAPI.getAll();
            setTickets(response.data);
            setError('');
        } catch (error) {
            console.error('Error fetching tickets:', error);
            setError('Failed to load tickets');
        } finally {
            setLoading(false);
        }
    };

    const fetchUsers = async () => {
        try {
            const response = await usersAPI.getAll();
            setUsers(response.data);
        } catch (error) {
            console.error('Error fetching users:', error);
            setError('Failed to load users: ' + (error.response?.data?.message || 'Unknown error'));
        }
    };

    useEffect(() => {
        if (user) {
            fetchTickets();
            const userRole = user.role?.trim() || user.role;
            const isAdminUser = userRole === 'admin' || isAdmin;
            if (isAdminUser) {
                fetchUsers();
            }
        }
    }, [isAdmin, user]);

    const handleCreateTicket = async (ticketData) => {
        try {
            await ticketsAPI.create(ticketData);
            setShowTicketForm(false);
            await fetchTickets();
            await Swal.fire({
                icon: 'success',
                title: 'Success!',
                text: 'Ticket created successfully',
                timer: 2000,
                showConfirmButton: false
            });
            return { success: true };
        } catch (error) {
            console.error('Error creating ticket:', error);
            const errorMessage = error.response?.data?.message || 'Failed to create ticket';
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: errorMessage
            });
            return { success: false, message: errorMessage };
        }
    };

    const handleUpdateTicket = async (id, ticketData) => {
        try {
            await ticketsAPI.update(id, ticketData);
            setEditingTicket(null);
            await fetchTickets();
            await Swal.fire({
                icon: 'success',
                title: 'Success!',
                text: 'Ticket updated successfully',
                timer: 2000,
                showConfirmButton: false
            });
            return { success: true };
        } catch (error) {
            console.error('Error updating ticket:', error);
            const errorMessage = error.response?.data?.message || 'Failed to update ticket';
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: errorMessage
            });
            return { success: false, message: errorMessage };
        }
    };

    const handleDeleteTicket = async (id) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc3545',
            cancelButtonColor: '#6c757d',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                await ticketsAPI.delete(id);
                await fetchTickets();
                await Swal.fire({
                    icon: 'success',
                    title: 'Deleted!',
                    text: 'Ticket has been deleted.',
                    timer: 2000,
                    showConfirmButton: false
                });
            } catch (error) {
                console.error('Error deleting ticket:', error);
                await Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: error.response?.data?.message || 'Failed to delete ticket'
                });
            }
        }
    };

    const handleStatusUpdate = async (id, status) => {
        try {
            await ticketsAPI.update(id, { status });
            await fetchTickets();
            await Swal.fire({
                icon: 'success',
                title: 'Status Updated!',
                text: 'Ticket status has been updated.',
                timer: 2000,
                showConfirmButton: false
            });
        } catch (error) {
            console.error('Error updating ticket status:', error);
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.response?.data?.message || 'Failed to update ticket status'
            });
        }
    };

    const handleEditTicket = (ticket) => {
        setEditingTicket(ticket);
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="container">
                    <div className="text-center" style={{ padding: '4rem' }}>
                        <div><i className="fas fa-spinner fa-spin"></i> Loading...</div>
                    </div>
                </div>
            </>
        );
    }

    const userRole = user?.role?.trim() || user?.role;
    const isAdminUser = isAdmin || userRole === 'admin';

    return (
        <>
            <Navbar />
            <div className="container">
                <div className="mb-4">
                    <h1><i className="fas fa-tachometer-alt"></i> Dashboard - {user?.role?.toUpperCase() || 'LOADING'}</h1>
                    <p className="text-muted">Welcome back, {user?.username || 'User'}!</p>
                </div>

                {error && (
                    <div className="alert alert-error mb-4">
                        {error}
                    </div>
                )}

                <div className="card mb-4">
                    <div className="card-body">
                        <div className="dashboard-header">
                            <div className="tabs">
                                {isAdminUser && (
                                    <button
                                        className={`tab-button ${activeTab === 'overview' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('overview')}
                                    >
                                        <i className="fas fa-chart-line"></i> Overview
                                    </button>
                                )}
                                <button
                                    className={`tab-button ${activeTab === 'tickets' ? 'active' : ''}`}
                                    onClick={() => setActiveTab('tickets')}
                                >
                                    <i className="fas fa-ticket-alt"></i> Tickets ({tickets.length})
                                </button>
                                {isAdminUser && (
                                    <button
                                        className={`tab-button ${activeTab === 'users' ? 'active' : ''}`}
                                        onClick={() => setActiveTab('users')}
                                    >
                                        <i className="fas fa-users"></i> Manage Users ({users.length})
                                    </button>
                                )}
                            </div>

                            {activeTab === 'tickets' && user?.role === 'user' && (
                                <button
                                    className="btn btn-primary"
                                    onClick={() => setShowTicketForm(true)}
                                >
                                    <i className="fas fa-plus"></i> Create Ticket
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {showTicketForm && (
                    <div className="modal-overlay">
                        <div className="modal">
                            <TicketForm
                                onSubmit={handleCreateTicket}
                                onCancel={() => setShowTicketForm(false)}
                                initialData={null}
                                isEdit={false}
                            />
                        </div>
                    </div>
                )}

                {editingTicket && (
                    <div className="modal-overlay">
                        <div className="modal">
                            <TicketForm
                                onSubmit={(data) => handleUpdateTicket(editingTicket._id, data)}
                                onCancel={() => setEditingTicket(null)}
                                initialData={editingTicket}
                                isEdit={true}
                            />
                        </div>
                    </div>
                )}

                {activeTab === 'overview' && isAdminUser && (
                    <AdminDashboard 
                        tickets={tickets} 
                        users={users} 
                        onStatusUpdate={handleStatusUpdate}
                    />
                )}

                {activeTab === 'tickets' && (
                    <TicketList
                        tickets={tickets}
                        currentUser={user}
                        onEdit={handleEditTicket}
                        onDelete={handleDeleteTicket}
                        onStatusUpdate={handleStatusUpdate}
                    />
                )}

                {activeTab === 'users' && isAdminUser && (
                    <UserManagement users={users} onUsersUpdate={fetchUsers} />
                )}
            </div>
            <style>{`
                .dashboard-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 1rem;
                }

                .tabs {
                    display: flex;
                    gap: 0.5rem;
                    flex-wrap: wrap;
                }

                .tab-button {
                    padding: 0.75rem 1.5rem;
                    border: none;
                    background: none;
                    border-radius: var(--border-radius);
                    cursor: pointer;
                    font-weight: 500;
                    transition: var(--transition);
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                }

                .tab-button:hover {
                    background-color: #e9ecef;
                }

                .tab-button.active {
                    background-color: var(--primary);
                    color: white;
                }

                @media (max-width: 768px) {
                    .dashboard-header {
                        flex-direction: column;
                        align-items: stretch;
                    }

                    .tabs {
                        width: 100%;
                    }

                    .tab-button {
                        flex: 1;
                        justify-content: center;
                    }

                    .dashboard-header .btn {
                        width: 100%;
                    }
                }
            `}</style>
        </>
    );
};

export default Dashboard;
