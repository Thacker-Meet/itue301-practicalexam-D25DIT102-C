import { useContext } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { AuthContext } from '../context/AuthContext.jsx'
import './NavBar.css'

function NavBar() {
  const { customer, token, role, logout } = useContext(AuthContext)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  function getLinkClass(path) {
    return pathname === path ? 'nav-link nav-link-active' : 'nav-link'
  }

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to={token ? '/my-parcels' : '/'} className="navbar-brand">
          <span className="brand-badge" aria-hidden="true">
            SP
          </span>
          <span>SwiftParcel</span>
        </Link>

        {token && (
          <nav className="navbar-links" aria-label="Main navigation">
            <Link
              to="/book"
              className={getLinkClass('/book')}
              aria-current={pathname === '/book' ? 'page' : undefined}
            >
              Book Parcel
            </Link>
            <Link
              to="/my-parcels"
              className={getLinkClass('/my-parcels')}
              aria-current={pathname === '/my-parcels' ? 'page' : undefined}
            >
              My Parcels
            </Link>
            {role === 'agent' && (
              <Link
                to="/agent"
                className={getLinkClass('/agent')}
                aria-current={pathname === '/agent' ? 'page' : undefined}
              >
                Agent Panel
              </Link>
            )}
          </nav>
        )}

        {token && (
          <div className="navbar-user">
            <span className="user-name">{customer?.name || 'Customer'}</span>
            <button
              type="button"
              className="btn btn-logout"
              onClick={handleLogout}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </header>
  )
}

export default NavBar
