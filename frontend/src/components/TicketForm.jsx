import React, { useState, useEffect } from 'react';

const TicketForm = ({ onSubmit, onCancel, initialData, isEdit = false, userRole }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'open'
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        status: initialData.status || 'open'
      });
    }
  }, [initialData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      setError('Title is required');
      return;
    }
    
    if (!formData.description.trim()) {
      setError('Description is required');
      return;
    }

    if (formData.title.trim().length < 3) {
      setError('Title must be at least 3 characters long');
      return;
    }

    setLoading(true);
    setError('');

    try {
      let submitData = { ...formData };
      if (userRole === 'user') {
        delete submitData.status;
      }
      
      const result = await onSubmit(submitData);
      if (!result.success) {
        setError(result.message);
      }
    } catch (error) {
      console.error('Form submission error:', error);
      setError('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
    if (error) setError('');
  };

  return (
    <div className="card">
      <div className="card-header">
        <h3>
          {isEdit ? (
            <>
              <i className="fas fa-edit"></i> Edit Ticket
            </>
          ) : (
            <>
              <i className="fas fa-plus"></i> Create New Ticket
            </>
          )}
        </h3>
      </div>
      <div className="card-body">
        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label"><i className="fas fa-heading"></i> Title *</label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="form-control"
              placeholder="Enter a clear and concise title for your ticket"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label className="form-label"><i className="fas fa-align-left"></i> Description *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              className="form-control"
              rows="6"
              placeholder="Describe your issue in detail. Include steps to reproduce, expected behavior, and actual behavior."
              required
              disabled={loading}
            />
          </div>

          {isEdit && userRole === 'admin' && (
            <div className="form-group">
              <label className="form-label"><i className="fas fa-info-circle"></i> Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="form-control"
                disabled={loading}
              >
                <option value="open">Open</option>
                <option value="in-progress">In Progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          )}

          <div className="d-flex justify-content-between gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="btn btn-secondary"
              disabled={loading}
            >
              <i className="fas fa-times"></i> Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? (
                <>
                  <i className="fas fa-spinner fa-spin"></i> Saving...
                </>
              ) : isEdit ? (
                <>
                  <i className="fas fa-save"></i> Update Ticket
                </>
              ) : (
                <>
                  <i className="fas fa-paper-plane"></i> Create Ticket
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TicketForm;
