const StatusBadge = ({ status }) => {
  const getStatusBadgeClass = (status) => {
    switch (status) {
      case "approved":
      case "active":
        return "bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium";
      case "pending":
        return "bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm font-medium";
      case "rejected":
      case "inactive":
        return "bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-medium";
      default:
        return "bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium";
    }
  };

  return (
    <span className={getStatusBadgeClass(status)}>
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
};

export default StatusBadge;
