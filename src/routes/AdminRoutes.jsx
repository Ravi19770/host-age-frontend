
import React, { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "axios";
import API_URL from "../config/api";

export default function AdminRoute() {
  const { user, loading } = useAuth();
  const [ownerStatus, setOwnerStatus] = useState("checking");

  useEffect(() => {
    let active = true;

    const verifyOwner = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        if (active) setOwnerStatus("unauthenticated");
        return;
      }

      try {
        await axios.get(`${API_URL}/api/admin/me`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (active) setOwnerStatus("allowed");
      } catch (error) {
        if (!active) return;

        const status = error?.response?.status;

        if (status === 401) {
          setOwnerStatus("unauthenticated");
        } else if (status === 403) {
          setOwnerStatus("forbidden");
        } else {
          setOwnerStatus("error");
        }
      }
    };

    if (!loading && user) {
      verifyOwner();
    } else if (!loading && !user) {
      setOwnerStatus("unauthenticated");
    }

    return () => {
      active = false;
    };
  }, [loading, user]);

  if (loading || ownerStatus === "checking") {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Verifying owner access...
      </div>
    );
  }

  if (ownerStatus === "unauthenticated") {
    return <Navigate to="/login" replace />;
  }

  if (ownerStatus === "forbidden") {
    return <Navigate to="/dashboard" replace />;
  }

  if (ownerStatus === "error") {
    return <div>Owner verification failed. Please try again later.</div>;
  }

  return <Outlet />;
}
