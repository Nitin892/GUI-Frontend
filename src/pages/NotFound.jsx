import React from "react";
import { useNavigate } from "react-router-dom";
import Button from "../components/ui/Button";

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center px-4">
        <h1 className="text-9xl font-bold text-gray-800">404</h1>
        <h2 className="text-3xl font-semibold text-gray-700 mt-4">
          Page Not Found
        </h2>
        <p className="text-gray-600 mt-4 mb-8 max-w-md mx-auto">
          The page you are looking for doesn't exist or has been removed.
        </p>
        <div className="flex gap-4 justify-center">
          <Button variant="primary" onClick={() => navigate("/")}>
            Go to Login
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
