import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import { toast } from "react-toastify";
import { io } from "socket.io-client";

Modal.setAppElement("#root");

const Notifications = ({ onNewNotification }) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  useEffect(() => {
    const socket = io("http://localhost:3000", {
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
    });

    const handleNewNotification = (newNotification) => {
      setNotifications((prev) => [...prev, newNotification]);
      setUnreadCount((prev) => prev + 1);
      toast.info(newNotification.message, {
        position: "top-right",
        autoClose: 3000,
      });
      onNewNotification(newNotification);
      sendEmailNotification(newNotification.message);
    };

    socket.on("newNotification", handleNewNotification);

    return () => {
      socket.off("newNotification", handleNewNotification);
      socket.disconnect();
    };
  }, []);

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((notif) =>
        notif.id === id ? { ...notif, read: true } : notif
      )
    );
    setUnreadCount((prev) => Math.max(prev - 1, 0));
  };

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((notif) => ({ ...notif, read: true })));
    setUnreadCount(0);
  };

  const sendEmailNotification = async (message) => {
    try {
      await fetch("http://localhost:3000/send-email", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message }),
      });
    } catch (error) {
      console.error("E-posta gönderilemedi:", error);
    }
  };

  return (
    <div className="position-relative">
      <button
        className="btn btn-info position-relative"
        onClick={() => setIsModalOpen(true)}
      >
        🔔
        {unreadCount > 0 && (
          <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
            {unreadCount}
            <span className="visually-hidden"></span>
          </span>
        )}
      </button>

      <Modal
        isOpen={isModalOpen}
        onRequestClose={() => setIsModalOpen(false)}
        style={{
          content: {
            top: "50%",
            left: "50%",
            right: "auto",
            bottom: "auto",
            marginRight: "-50%",
            transform: "translate(-50%, -50%)",
            width: "90%",
            maxWidth: "500px",
            maxHeight: "90vh",
            overflowY: "auto",
            padding: "25px",
            borderRadius: "12px",
            backgroundColor: "#ffffff",
            boxShadow: "0 4px 15px rgba(0, 0, 0, 0.2)",
            border: "none",
          },
          overlay: {
            backgroundColor: "rgba(0, 0, 0, 0.6)",
          },
        }}
      >
        <h2 className="mb-4 text-center">Bildirimlər</h2>
        {notifications.length === 0 ? (
          <p className="text-center">Heç bir bildirim yoxdur.</p>
        ) : (
          <>
            <div className="d-flex justify-content-end mb-3">
              <button className="btn btn-sm btn-primary" onClick={markAllAsRead}>
                Hamısını Oxundu İşarələ
              </button>
            </div>
            <ul className="list-group">
              {notifications.map((notif) => (
                <li
                  key={notif.id}
                  className={`list-group-item ${!notif.read ? "bg-light" : ""} d-flex justify-content-between align-items-center`}
                >
                  <div>
                    {notif.message} <small>({notif.time})</small>
                  </div>
                  {!notif.read && (
                    <button
                      className="btn btn-sm btn-success"
                      onClick={() => markAsRead(notif.id)}
                    >
                      Oxundu
                    </button>
                  )}
                </li>
              ))}
            </ul>
          </>
        )}
        <button
          className="btn btn-secondary mt-4 w-100"
          onClick={() => setIsModalOpen(false)}
        >
          Bağla
        </button>
      </Modal>
    </div>
  );
};

export default Notifications;