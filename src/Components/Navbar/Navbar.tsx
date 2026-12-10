import React, { useState } from 'react';
import './Navbar.css';
import ShareModal from '../../Pages/Notes/ShareNote/ShareNote';
import { useNavigate } from 'react-router-dom';

const Navbar: React.FC = () => {
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const navigate = useNavigate();
  const [, setProfileModalOpen] = useState(false);
  return (
    <nav className= "navbar">

      <div className= "nav-search">
        <span>🔍</span>
        <input type="text" name="" placeholder='Search notes....' />
      </div>
      
      <div className="nav-tabs">
        <button className="tab active">Recent</button>
        <button className="tab pin" onClick={() => navigate('/notes/pinned')}>Pinned</button>
      </div>

      <div className="nav-right">
        <button className="nav-bell">🕭</button>
        <button className='nav-btn primary' onClick={() => setShareModalOpen(true)}>Share</button>
        <ShareModal isOpen={shareModalOpen} onClose={() => setShareModalOpen(false)} />
        <div className="nav-avatar" onClick={() => setProfileModalOpen(true)} >A</div>
        {/* <ProfileModal isOpen={profileeModalOpen} onClose={() => setProfileMsodalOpen(false)} /> */}
      </div>
    </nav>
  );
};

export default Navbar;