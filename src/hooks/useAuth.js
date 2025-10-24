// src/hooks/useAuth.js  
import { useState, useEffect } from 'react';  
import { getAuth } from 'firebase/auth';  
import { getDatabase, ref, get } from 'firebase/database';  
import { app } from '../firebase/firebase';  

export const useAuth = () => {  
  const [userRole, setUserRole] = useState(null);  
  const [loading, setLoading] = useState(true);  
  const [error, setError] = useState(null);  

  useEffect(() => {  
    const auth = getAuth(app);  
    const user = auth.currentUser;  
  
    console.log('Current user:', user); // Log current user  
  
    if (user) {  
      const db = getDatabase(app);  
      const userRef = ref(db, `users/${user.uid}`);  
  
      get(userRef)  
        .then((snapshot) => {  
          if (snapshot.exists()) {  
            const userData = snapshot.val();  
            console.log('User data:', userData); // Log user data to check if it's correct  
            
            if (userData.role) {  
              setUserRole(userData.role);  
            } else {  
              // Continue with employee check  
            }  
          } else {  
            console.log('No user data found');   
            setUserRole(null);  
          }  
        })  
        .catch((err) => {  
          console.error('Error fetching user data:', err);  
          setError(err.message);  
          setUserRole(null);  
        })  
        .finally(() => {  
          setLoading(false);  
        });  
    } else {  
      setUserRole(null);  
      setLoading(false);  
    }  
  }, []);

  console.log('userRole:', userRole);
  return { userRole, loading, error };  
};