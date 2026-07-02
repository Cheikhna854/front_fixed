import React from 'react'
import Navbar from './../../composants/Navbar';
import Footer from './../../composants/Footer';
import { Outlet } from 'react-router-dom';

const UserLayout = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar/>
      <div className="flex-1">
        <Outlet/>
      </div>
      <Footer/>
    </div>
  )
}

export default UserLayout
