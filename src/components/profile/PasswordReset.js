import React, { useState, useEffect } from "react";
import InputPasswordGroup from "../../components/input/InputPasswordGroup";
import { getAuth, reauthenticateWithCredential, EmailAuthProvider, updatePassword, onAuthStateChanged } from "firebase/auth";
import { getDatabase, ref, update } from "firebase/database";

const PasswordResetForm = () => {
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [user, setUser] = useState(null);

  useEffect(() => {
    const auth = getAuth();
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      console.log("User logged in:", currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!oldPassword || !newPassword || !confirmPassword) {
      setErrorMessage("Please fill in all fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("New password and confirm password do not match.");
      return;
    }

    if (!user) {
      setErrorMessage("User not logged in.");
      return;
    }

    try {
      const credential = EmailAuthProvider.credential(user.email, oldPassword);
      await reauthenticateWithCredential(user, credential);
      await updatePassword(user, newPassword);

      const db = getDatabase();
      const dbRef = ref(db, `users/${user.uid}`);
      await update(dbRef, { password: newPassword });

      setSuccessMessage("Password updated successfully!");
      setErrorMessage("");
    } catch (error) {
      setErrorMessage("Failed to update password: " + error.message);
      setSuccessMessage("");
    }
  };

  return (
    <div className="admin-content mx-auto">
      <div className="w-100 mb-5">
        <h4>Password Reset</h4>
      </div>
      <div className="w-75">
        {errorMessage && <div className="alert alert-danger">{errorMessage}</div>}
        {successMessage && <div className="alert alert-success">{successMessage}</div>}
        <form onSubmit={handleSubmit}>
          <div className="container-fluid">
            <div className="row">
              <div className="col-4">
                <InputPasswordGroup
                  inputClassName="form-control form-control-sm"
                  labelClassName="mb-2"
                  label="Old Password"
                  name="oldPassword"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                />
              </div>
              <div className="col-4">
                <InputPasswordGroup
                  inputClassName="form-control form-control-sm"
                  labelClassName="mb-2"
                  label="New Password"
                  name="newPassword"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
            </div>
            <div className="row">
              <div className="col-4">
                <InputPasswordGroup
                  inputClassName="form-control form-control-sm"
                  labelClassName="mb-2"
                  label="Confirm Password"
                  name="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                />
              </div>
            </div>
            <div className="row">
              <div className="col-12 mt-3">
                <div className="form-group">
                  <button type="reset" className="btn btn-warning" onClick={() => {
                    setOldPassword("");
                    setNewPassword("");
                    setConfirmPassword("");
                    setErrorMessage("");
                    setSuccessMessage("");
                  }}>
                    <i className="bi bi-arrow-clockwise"></i> Reset</button>
                  <button type="submit" className="btn btn-success mx-2" value="Update Password">
                    <i className="bi bi-arrow-repeat"></i> Update Password</button>
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PasswordResetForm;
