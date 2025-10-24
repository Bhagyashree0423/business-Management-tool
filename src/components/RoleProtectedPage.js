import React, { useState, useEffect } from 'react';
import { useHistory } from 'react-router-dom';
import { Modal, Button } from 'react-bootstrap';

const RoleProtectedPage = ({ children, userRole, loading, error }) => {
  const [showModal, setShowModal] = useState(false);
  const history = useHistory();

  useEffect(() => {
    if (!loading) {
      if (userRole !== 'admin' && userRole !== 'employee') {
        setShowModal(true);
      }
    }
  }, [loading, userRole]);

  const handleClose = () => {
    setShowModal(false);
  };

  const handleRedirect = () => {
    handleClose();
    history.push('/app/dashboard');
  };

  return (
    <>
      <Modal show={showModal} onHide={handleClose}>
        <Modal.Header closeButton>
          <Modal.Title>Access Denied</Modal.Title>
        </Modal.Header>
        <Modal.Body>You do not have permission to access this page.</Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={handleClose}>Close</Button>
          <Button variant="primary" onClick={handleRedirect}>Go to Home</Button>
        </Modal.Footer>
      </Modal>

      {loading ? (
        <div>Loading...</div>
      ) : error ? (
        <Modal show onHide={handleClose}>
          <Modal.Header closeButton>
            <Modal.Title>Error</Modal.Title>
          </Modal.Header>
          <Modal.Body>{error}</Modal.Body>
          <Modal.Footer>
            <Button variant="primary" onClick={handleClose}>Close</Button>
          </Modal.Footer>
        </Modal>
      ) : (
        (userRole === 'admin' || userRole === 'employee') ? children : null
      )}
    </>
  );
};

export default RoleProtectedPage;
