import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext.jsx'
import './AgentPanel.css'

function AgentPanel() {
  const { customer } = useContext(AuthContext)

  return (
    <section className="page-section">
      <div className="agent-card">
        <h1>Agent Panel</h1>
        <p className="page-subtitle">
          Welcome, {customer?.name || 'Courier Agent'}. Manage parcel dispatch
          and delivery statuses from this workspace.
        </p>

        <div className="placeholder-box">
          <h2>Parcel Status Update</h2>
          <p>
            Parcel status update controls will be connected to the backend API
            in Task 2.
          </p>
        </div>
      </div>
    </section>
  )
}

export default AgentPanel
