import React from "react";
import './Profile.css';

interface ProfileProps {
    isOpen: boolean;
    onClose: () => void;
}

const ProfileModal: React.FC<ProfileProps> = ({  }) => {


    return (
        <div className="modal-overlay">
            <div className="modal-container">
                <div className="modal-header">
                    <div>
                        <h2>Emmanuel Henry</h2>
                        <p>Glad to have you </p>
                    </div>

                </div>
            </div>
        </div>
    )
}

export default ProfileModal;