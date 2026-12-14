import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import Layout from './layout/Layout'
import ContributePage from './pages/ContributePage'
import DrawIconPage from './pages/DrawIconPage'
import EditIconPage from './pages/EditIconPage'
import GalleryPage from './pages/GalleryPage'
import HomePage from './pages/HomePage'
import IconDetailPage from './pages/IconDetailPage'
import MySubmissionsPage from './pages/MySubmissionsPage'
import ResourcesPage from './pages/ResourcesPage'
import SignInPage from './pages/SignInPage'
import './App.css'

export default function App() {
  const location = useLocation()
  const background = location.state?.backgroundLocation

  return (
    <>
      <Routes location={background || location}>
        <Route path="/" element={<Layout />}>
          <Route index element={<HomePage />} />
          <Route path="gallery" element={<GalleryPage />} />
          <Route path="icons/:uniqueId" element={<IconDetailPage />} />
          <Route path="resources" element={<ResourcesPage />} />
          <Route path="contribute" element={<ContributePage />} />
          <Route path="contribute/draw" element={<DrawIconPage />} />
          <Route path="my-submissions" element={<MySubmissionsPage />} />
          <Route path="my-submissions/:uniqueId/edit" element={<EditIconPage />} />
          <Route path="sign-in" element={<SignInPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>

      {background && (
        <Routes>
          <Route path="/icons/:uniqueId" element={<IconDetailPage />} />
        </Routes>
      )}
    </>
  )
}
