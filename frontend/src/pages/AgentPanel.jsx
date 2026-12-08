import { useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const { customer, role } = useAuth();

  return (
    <div className="page">
      <h1>Agent Panel</h1>
      <p>Signed in as <strong>{customer?.name || customer?.email}</strong> (role: {role}).</p>
      <p>Agent operations such as updating parcel status, assigning hubs and viewing all
         shipments will be managed here.</p>
    </div>
  );
}
