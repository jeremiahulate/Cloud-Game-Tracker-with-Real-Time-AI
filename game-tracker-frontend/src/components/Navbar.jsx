import { Link } from "react-router-dom";
import { signOut } from "aws-amplify/auth";

export default function Navbar() {
    return (
        <nav className="navbar">
            <Link to="/" className="logo">
            GameTracker
            </Link>

            <div className="nav-links">
                <Link to="/">Home</Link>
                <Link to="/games">Games</Link>
                <Link to="/profile">Profile</Link>
                <Link to="/dashboard">Dashboard</Link>
            </div>

            <button onClick={() => signOut()}>Logout</button>
        </nav>
    );
}