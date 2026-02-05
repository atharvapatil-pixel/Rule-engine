import React from 'react';
import { useLocation } from 'react-router-dom';
import bgImage from '@/assets/bg_image_alt.jpg';

export const GlobalBackground = () => {
    const location = useLocation();
    const isAuthPage = ['/login', '/register'].includes(location.pathname);

    return (
        <div className={`fixed inset-0 z-0 overflow-hidden bg-slate-950 pointer-events-none transition-opacity duration-500 ${isAuthPage ? 'opacity-100' : 'opacity-0'}`}>
            <img
                src={bgImage}
                alt=""
                className="w-full h-full object-cover select-none"
                loading="eager"
            />
            {/* Split Gradient Overlay */}
            <div
                className="absolute inset-0 z-10"
                style={{
                    background: `linear-gradient(to right, rgba(15, 23, 42, 0.9) 0%, rgba(15, 23, 42, 0.4) 50%, rgba(255, 255, 255, 0.3) 50%, rgba(255, 255, 255, 0.6) 100%)`
                }}
            />
            {/* Atmospheric cloudy blobs */}
            <div className="absolute inset-0 z-20 opacity-30"
                style={{
                    backgroundImage: `radial-gradient(circle at 80% 20%, #fff 0%, transparent 40%), 
                                     radial-gradient(circle at 90% 80%, #fff 0%, transparent 40%)`
                }}
            />
        </div>
    );
};
