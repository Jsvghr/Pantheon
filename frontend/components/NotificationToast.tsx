import React from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

export const notify = (msg: string) => toast(msg);

const NotificationToast: React.FC = () => (
	<ToastContainer
		position="top-right"
		autoClose={4000}
		limit={3}
		pauseOnHover
		newestOnTop
		closeOnClick
		draggable
		theme="colored"
		role="alert"
	/>
);

export default NotificationToast;
