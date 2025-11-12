import { createBrowserRouter } from 'react-router-dom'
import { ProtectedRoute } from '../components/ProtectedRoute'
import { PublicRoute } from '../components/PublicRoute'
import { FeedPage } from '../features/feed/FeedPage'
import { ProfilePage } from '../features/profile/ProfilePage'
import { ChatPage } from '../features/chat/ChatPage'
import { LoginPage } from '../features/auth/LoginPage'
import { RegisterPage } from '../features/auth/RegisterPage'
import { NotFoundPage } from '../components/NotFoundPage'

export const router = createBrowserRouter([
  {
    element: <ProtectedRoute />,
    children: [
      {
        path: '/',
        element: <FeedPage />,
      },
      {
        path: '/profile/:username?',
        element: <ProfilePage />,
      },
      {
        path: '/chat',
        element: <ChatPage />,
      },
    ],
  },
  {
    element: <PublicRoute />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/register',
        element: <RegisterPage />,
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])

