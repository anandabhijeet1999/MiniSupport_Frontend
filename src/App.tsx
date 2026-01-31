import { Link, Route, Routes, NavLink } from 'react-router-dom';
import TicketListPage from './features/tickets/TicketListPage';
import TicketDetailPage from './features/tickets/TicketDetailPage';
import CreateTicketPage from './features/tickets/CreateTicketPage';

function App() {
  return (
    <div className="app-root">
      <header className="app-header">
        <Link to="/" className="app-title">
          Mini Support Desk
        </Link>
        <nav className="app-nav" aria-label="Main navigation">
          <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Tickets
          </NavLink>
          <NavLink
            to="/tickets/new"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Create Ticket
          </NavLink>
        </nav>
      </header>
      <main className="app-main">
        <Routes>
          <Route path="/" element={<TicketListPage />} />
          <Route path="/tickets/new" element={<CreateTicketPage />} />
          <Route path="/tickets/:id" element={<TicketDetailPage />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;

